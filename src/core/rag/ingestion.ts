import 'server-only';
import { and, eq, isNull } from 'drizzle-orm';
import { AgentError } from '../ai/errors';
import { getDb } from '../db/client';
import { knowledgeChunks, knowledgeDocuments } from '../db/schema';
import { chunkDocumentText, computeContentHash } from './chunker';
import { generateDocumentEmbeddings } from './embeddings';
import type { BatchSyncReport, DraftKnowledgeDocument, IngestionOutcome } from './types';

export interface UpsertOptions {
  /** Force re-chunking and re-embedding even if the content hash matches. */
  force?: boolean;
  /** Skip calling the external embedding API (stores lexical FTS chunks only). */
  skipEmbeddings?: boolean;
  env?: Record<string, string | undefined>;
}

/**
 * Idempotently upserts a knowledge document and its chunks into PostgreSQL + pgvector.
 *
 * PRIVACY INVARIANT:
 * Documents with `visibility === 'private'` are NEVER sent to the external embedding provider
 * and NEVER receive vector embeddings, preventing accidental leakage or indexing.
 */
export async function upsertKnowledgeDocument(
  doc: DraftKnowledgeDocument,
  options: UpsertOptions = {}
): Promise<IngestionOutcome> {
  const title = doc.title.trim();
  const content = doc.content.trim();
  if (!title || !content) {
    throw new AgentError('VALIDATION_ERROR', 'Knowledge document title and content are required.');
  }

  const db = getDb();
  const contentHash = computeContentHash(content);

  const [existing] = await db
    .select({
      id: knowledgeDocuments.id,
      contentHash: knowledgeDocuments.contentHash,
      visibility: knowledgeDocuments.visibility,
      title: knowledgeDocuments.title,
      category: knowledgeDocuments.category,
      sourceUrl: knowledgeDocuments.sourceUrl,
    })
    .from(knowledgeDocuments)
    .where(eq(knowledgeDocuments.externalKey, doc.externalKey))
    .limit(1);

  const isUnchanged =
    Boolean(existing) &&
    !options.force &&
    existing?.contentHash === contentHash &&
    existing?.visibility === doc.visibility &&
    existing?.title === title &&
    existing?.category === doc.category &&
    (existing?.sourceUrl ?? null) === (doc.sourceUrl ?? null);

  if (existing && isUnchanged) {
    const existingChunks = await db
      .select({ id: knowledgeChunks.id })
      .from(knowledgeChunks)
      .where(eq(knowledgeChunks.documentId, existing.id));

    // Backfill embeddings if a previously lexical-only public doc is re-synced after adding Gemini key
    const needsEmbeddingBackfill =
      doc.visibility === 'public' &&
      !options.skipEmbeddings &&
      (existingChunks.length === 0 ||
        (
          await db
            .select({ id: knowledgeChunks.id })
            .from(knowledgeChunks)
            .where(
              and(eq(knowledgeChunks.documentId, existing.id), isNull(knowledgeChunks.embedding))
            )
            .limit(1)
        ).length > 0);

    if (!needsEmbeddingBackfill) {
      return {
        externalKey: doc.externalKey,
        documentId: existing.id,
        status: 'skipped_unchanged',
        chunkCount: existingChunks.length,
        embeddedCount: 0,
      };
    }
  }

  const chunks = chunkDocumentText(content, {
    metadata: {
      sourceType: doc.sourceType,
      category: doc.category,
      language: doc.language,
      title,
      ...(doc.metadata ?? {}),
    },
  });

  // Security & privacy: ONLY embed public documents!
  let embeddings: (number[] | null)[] = chunks.map(() => null);
  let embeddedCount = 0;

  if (doc.visibility === 'public' && !options.skipEmbeddings && chunks.length > 0) {
    const vectors = await generateDocumentEmbeddings(
      chunks.map(c => `${title}\n\n${c.content}`),
      { env: options.env }
    );
    embeddings = vectors;
    embeddedCount = vectors.length;
  }

  const outcomeStatus: IngestionOutcome['status'] =
    doc.visibility === 'private' ? 'stored_private_unindexed' : existing ? 'updated' : 'inserted';

  const documentId = await db.transaction(async tx => {
    let targetDocId: string;

    if (existing) {
      await tx
        .update(knowledgeDocuments)
        .set({
          title,
          sourceType: doc.sourceType,
          language: doc.language,
          visibility: doc.visibility,
          category: doc.category,
          sourceUrl: doc.sourceUrl ?? null,
          contentHash,
          metadata: doc.metadata ?? {},
          updatedAt: new Date(),
        })
        .where(eq(knowledgeDocuments.id, existing.id));
      targetDocId = existing.id;
      await tx.delete(knowledgeChunks).where(eq(knowledgeChunks.documentId, targetDocId));
    } else {
      const [inserted] = await tx
        .insert(knowledgeDocuments)
        .values({
          sourceType: doc.sourceType,
          externalKey: doc.externalKey,
          title,
          language: doc.language,
          visibility: doc.visibility,
          category: doc.category,
          isActive: true,
          sourceUrl: doc.sourceUrl ?? null,
          contentHash,
          metadata: doc.metadata ?? {},
        })
        .returning({ id: knowledgeDocuments.id });

      if (!inserted) {
        throw new AgentError('DATABASE_ERROR', 'Failed to insert knowledge document.');
      }
      targetDocId = inserted.id;
    }

    if (chunks.length > 0) {
      await tx.insert(knowledgeChunks).values(
        chunks.map((chunk, idx) => ({
          documentId: targetDocId,
          chunkIndex: chunk.index,
          content: chunk.content,
          tokenCount: chunk.tokenCount,
          visibility: doc.visibility,
          metadata: chunk.metadata,
          embedding: embeddings[idx] ?? null,
        }))
      );
    }

    return targetDocId;
  });

  return {
    externalKey: doc.externalKey,
    documentId,
    status: outcomeStatus,
    chunkCount: chunks.length,
    embeddedCount,
  };
}

/**
 * Synchronizes a batch of documents and returns a structured report suitable for CLI logs or
 * `/admin/agent` status cards.
 */
export async function syncKnowledgeDocuments(
  docs: readonly DraftKnowledgeDocument[],
  options: UpsertOptions = {}
): Promise<BatchSyncReport> {
  const outcomes: IngestionOutcome[] = [];
  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  let privateOnly = 0;
  let totalChunks = 0;
  let totalEmbedded = 0;

  for (const doc of docs) {
    const outcome = await upsertKnowledgeDocument(doc, options);
    outcomes.push(outcome);
    totalChunks += outcome.chunkCount;
    totalEmbedded += outcome.embeddedCount;

    switch (outcome.status) {
      case 'inserted':
        inserted += 1;
        break;
      case 'updated':
        updated += 1;
        break;
      case 'skipped_unchanged':
        skipped += 1;
        break;
      case 'stored_private_unindexed':
        privateOnly += 1;
        break;
    }
  }

  return {
    total: docs.length,
    inserted,
    updated,
    skipped,
    privateOnly,
    totalChunks,
    totalEmbedded,
    outcomes,
  };
}
