import { NextRequest, NextResponse } from 'next/server';
import { desc, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AgentError, toSafeErrorResponse } from '@/core/ai/errors';
import { getDb, isDatabaseConfigured } from '@/core/db/client';
import { getServerEnv } from '@/core/env';
import { knowledgeDocuments } from '@/core/db/schema';
import { upsertKnowledgeDocument } from '@/core/rag/ingestion';
import { requireAdminRequest, writeAdminAuditLog } from '@/core/security/admin-guard';

const ManualDocSchema = z.object({
  externalKey: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-zA-Z0-9:._-]+$/),
  title: z.string().min(2).max(200),
  content: z.string().min(10).max(50_000),
  category: z.enum([
    'profile',
    'experience',
    'project',
    'skill',
    'certificate',
    'service',
    'faq',
    'cv',
    'goal',
    'other',
  ]),
  language: z.enum(['ar', 'en', 'both']).default('both'),
  visibility: z.enum(['public', 'private']).default('public'),
  sourceUrl: z.string().url().optional().or(z.literal('')),
});

export async function GET(req: NextRequest) {
  try {
    requireAdminRequest(req);

    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        success: true,
        databaseConfigured: false,
        documents: [],
      });
    }

    const db = getDb();
    const docs = await db
      .select({
        id: knowledgeDocuments.id,
        sourceType: knowledgeDocuments.sourceType,
        externalKey: knowledgeDocuments.externalKey,
        title: knowledgeDocuments.title,
        language: knowledgeDocuments.language,
        visibility: knowledgeDocuments.visibility,
        category: knowledgeDocuments.category,
        isActive: knowledgeDocuments.isActive,
        sourceUrl: knowledgeDocuments.sourceUrl,
        updatedAt: knowledgeDocuments.updatedAt,
        chunkCount: sql<number>`(SELECT count(*)::int FROM knowledge_chunks kc WHERE kc.document_id = ${knowledgeDocuments.id})`,
        embeddedCount: sql<number>`(SELECT count(*)::int FROM knowledge_chunks kc WHERE kc.document_id = ${knowledgeDocuments.id} AND kc.embedding IS NOT NULL)`,
      })
      .from(knowledgeDocuments)
      .orderBy(desc(knowledgeDocuments.updatedAt))
      .limit(200);

    return NextResponse.json({
      success: true,
      databaseConfigured: true,
      documents: docs,
    });
  } catch (error) {
    const { status, body } = toSafeErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = requireAdminRequest(req);
    if (!isDatabaseConfigured()) {
      throw new AgentError(
        'NOT_CONFIGURED',
        'DATABASE_URL must be configured to add knowledge documents.'
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      throw new AgentError('VALIDATION_ERROR', 'Invalid JSON body.');
    }

    const parsed = ManualDocSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AgentError('VALIDATION_ERROR', 'Invalid knowledge document fields.');
    }

    const outcome = await upsertKnowledgeDocument(
      {
        sourceType: 'manual',
        externalKey: `manual:${parsed.data.externalKey}`,
        title: parsed.data.title,
        content: parsed.data.content,
        category: parsed.data.category,
        language: parsed.data.language,
        visibility: parsed.data.visibility,
        sourceUrl: parsed.data.sourceUrl || undefined,
      },
      { skipEmbeddings: !getServerEnv().GOOGLE_GENERATIVE_AI_API_KEY }
    );

    await writeAdminAuditLog({
      actor: session.email,
      action: 'knowledge.upsert',
      target: outcome.documentId,
      metadata: {
        externalKey: outcome.externalKey,
        visibility: parsed.data.visibility,
        status: outcome.status,
      },
    });

    return NextResponse.json({ success: true, outcome }, { status: 201 });
  } catch (error) {
    const { status, body } = toSafeErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
