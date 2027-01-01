import 'server-only';
import { sql } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '../db/client';
import { getServerEnv } from '../env';
import type { KnowledgeCategory, StoredCitation } from '../db/schema';
import { formatVectorLiteral, generateQueryEmbedding } from './embeddings';
import type { RetrievalOptions, RetrievalResult, RetrievedChunk } from './types';

export interface RankedCandidateRow {
  chunkId: string;
  documentId: string;
  title: string;
  category: KnowledgeCategory;
  content: string;
  sourceUrl?: string | null;
  score: number;
  metadata?: Record<string, unknown> | null;
}

const RRF_K = 60;
const DEFAULT_LIMIT = 6;
const DEFAULT_MIN_VECTOR_SIMILARITY = 0.25;

/**
 * Combines vector similarity candidates and lexical FTS candidates using Reciprocal Rank Fusion
 * (RRF). Exported as a pure function so ranking & citation logic are deterministically unit-tested.
 */
export function fuseHybridCandidates(
  vectorRows: readonly RankedCandidateRow[],
  lexicalRows: readonly RankedCandidateRow[],
  limit: number = DEFAULT_LIMIT
): RetrievedChunk[] {
  const merged = new Map<string, RetrievedChunk>();

  vectorRows.forEach((row, rank) => {
    const rrfContribution = 1 / (RRF_K + rank + 1);
    merged.set(row.chunkId, {
      chunkId: row.chunkId,
      documentId: row.documentId,
      title: row.title,
      category: row.category,
      content: row.content,
      sourceUrl: row.sourceUrl ?? undefined,
      vectorScore: Math.max(0, Math.min(1, row.score)),
      lexicalScore: 0,
      hybridScore: rrfContribution,
      metadata: row.metadata ?? {},
    });
  });

  lexicalRows.forEach((row, rank) => {
    const rrfContribution = 1 / (RRF_K + rank + 1);
    const existing = merged.get(row.chunkId);
    if (existing) {
      existing.lexicalScore = Math.max(0, row.score);
      existing.hybridScore += rrfContribution;
      return;
    }

    merged.set(row.chunkId, {
      chunkId: row.chunkId,
      documentId: row.documentId,
      title: row.title,
      category: row.category,
      content: row.content,
      sourceUrl: row.sourceUrl ?? undefined,
      vectorScore: 0,
      lexicalScore: Math.max(0, row.score),
      hybridScore: rrfContribution,
      metadata: row.metadata ?? {},
    });
  });

  return [...merged.values()]
    .sort((a, b) => b.hybridScore - a.hybridScore || b.vectorScore - a.vectorScore)
    .slice(0, Math.max(1, limit));
}

/**
 * Deduplicates retrieved chunks by document ID to build clean UI citations.
 */
export function buildCitations(chunks: readonly RetrievedChunk[]): StoredCitation[] {
  const byDoc = new Map<string, StoredCitation>();
  for (const chunk of chunks) {
    const prev = byDoc.get(chunk.documentId);
    if (!prev || chunk.vectorScore > (prev.similarity ?? 0)) {
      byDoc.set(chunk.documentId, {
        documentId: chunk.documentId,
        title: chunk.title,
        category: chunk.category,
        ...(chunk.sourceUrl ? { sourceUrl: chunk.sourceUrl } : {}),
        ...(chunk.vectorScore > 0 ? { similarity: Number(chunk.vectorScore.toFixed(4)) } : {}),
      });
    }
  }
  return [...byDoc.values()];
}

interface SqlChunkRow extends Record<string, unknown> {
  chunk_id: string;
  document_id: string;
  title: string;
  category: KnowledgeCategory;
  content: string;
  source_url: string | null;
  score: number | string;
  metadata: Record<string, unknown> | null;
}

function mapSqlRow(row: SqlChunkRow): RankedCandidateRow {
  return {
    chunkId: row.chunk_id,
    documentId: row.document_id,
    title: row.title,
    category: row.category,
    content: row.content,
    sourceUrl: row.source_url,
    score: Number(row.score) || 0,
    metadata: row.metadata,
  };
}

/**
 * Executes hybrid semantic (`pgvector` cosine) + full-text (`tsvector`) retrieval.
 *
 * SECURITY INVARIANT: Every SQL query unconditionally enforces:
 *   `kd.visibility = 'public' AND kc.visibility = 'public' AND kd.is_active = true`
 * Private records can NEVER enter LLM context or visitor responses.
 */
export async function retrievePublicKnowledge(options: RetrievalOptions): Promise<RetrievalResult> {
  const cleanedQuery = options.query.trim();
  const limit = Math.max(1, Math.min(options.limit ?? DEFAULT_LIMIT, 15));
  const minVectorSimilarity = options.minVectorSimilarity ?? DEFAULT_MIN_VECTOR_SIMILARITY;
  const candidatePool = Math.max(limit * 3, 12);

  if (!cleanedQuery || !isDatabaseConfigured()) {
    return {
      chunks: [],
      citations: [],
      topSimilarity: 0,
      usedVectorSearch: false,
      usedLexicalSearch: false,
    };
  }

  const db = getDb();
  const categoryClause = options.category ? sql`AND kd.category = ${options.category}` : sql``;

  let vectorRows: RankedCandidateRow[] = [];
  let usedVectorSearch = false;

  // 1. Vector semantic search (skip cleanly without noisy logs if Gemini key is unconfigured)
  const canEmbed =
    Boolean(options.queryEmbedding) ||
    Boolean(getServerEnv(options.env).GOOGLE_GENERATIVE_AI_API_KEY);
  if (canEmbed) {
    try {
      const queryVector =
        options.queryEmbedding ??
        (await generateQueryEmbedding(cleanedQuery, { env: options.env }));
      const vectorLiteral = formatVectorLiteral(queryVector);

      const res = await db.execute<SqlChunkRow>(sql`
        SELECT
          kc.id AS chunk_id,
          kc.document_id AS document_id,
          kd.title AS title,
          kd.category AS category,
          kc.content AS content,
          kd.source_url AS source_url,
          (1 - (kc.embedding <=> ${vectorLiteral}::vector)) AS score,
          kc.metadata AS metadata
        FROM knowledge_chunks kc
        INNER JOIN knowledge_documents kd ON kd.id = kc.document_id
        WHERE kd.visibility = 'public'
          AND kc.visibility = 'public'
          AND kd.is_active = true
          AND kc.embedding IS NOT NULL
          ${categoryClause}
        ORDER BY kc.embedding <=> ${vectorLiteral}::vector ASC
        LIMIT ${candidatePool}
      `);

      vectorRows = res.rows.map(mapSqlRow).filter(row => row.score >= minVectorSimilarity);
      usedVectorSearch = true;
    } catch (error) {
      console.warn('Vector retrieval skipped or unavailable; using lexical search:', error);
    }
  }

  // 2. Full-text lexical search (simple dictionary preserves both Arabic & English tokens)
  let lexicalRows: RankedCandidateRow[] = [];
  let usedLexicalSearch = false;
  try {
    const res = await db.execute<SqlChunkRow>(sql`
      SELECT
        kc.id AS chunk_id,
        kc.document_id AS document_id,
        kd.title AS title,
        kd.category AS category,
        kc.content AS content,
        kd.source_url AS source_url,
        ts_rank_cd(kc.tsv, plainto_tsquery('simple', ${cleanedQuery})) AS score,
        kc.metadata AS metadata
      FROM knowledge_chunks kc
      INNER JOIN knowledge_documents kd ON kd.id = kc.document_id
      WHERE kd.visibility = 'public'
        AND kc.visibility = 'public'
        AND kd.is_active = true
        AND kc.tsv @@ plainto_tsquery('simple', ${cleanedQuery})
        ${categoryClause}
      ORDER BY score DESC
      LIMIT ${candidatePool}
    `);

    lexicalRows = res.rows.map(mapSqlRow);
    usedLexicalSearch = true;
  } catch (error) {
    console.warn('Lexical retrieval failed:', error);
  }

  const chunks = fuseHybridCandidates(vectorRows, lexicalRows, limit);
  const topSimilarity = chunks.reduce((max, c) => Math.max(max, c.vectorScore), 0);

  return {
    chunks,
    citations: buildCitations(chunks),
    topSimilarity: Number(topSimilarity.toFixed(4)),
    usedVectorSearch,
    usedLexicalSearch,
  };
}
