import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AgentError, toSafeErrorResponse } from '@/core/ai/errors';
import { isDatabaseConfigured } from '@/core/db/client';
import { getServerEnv } from '@/core/env';
import { fetchGitHubKnowledgeDocuments } from '@/core/rag/github-source';
import { syncKnowledgeDocuments } from '@/core/rag/ingestion';
import { buildPortfolioKnowledgeDocuments } from '@/core/rag/portfolio-source';
import { requireAdminRequest, writeAdminAuditLog } from '@/core/security/admin-guard';

const SyncSchema = z.discriminatedUnion('source', [
  z.object({
    source: z.literal('portfolio'),
    force: z.boolean().optional(),
  }),
  z.object({
    source: z.literal('github'),
    repos: z.array(z.string().min(3).max(160)).min(1).max(10),
    force: z.boolean().optional(),
  }),
]);

export async function POST(req: NextRequest) {
  try {
    const session = requireAdminRequest(req);
    if (!isDatabaseConfigured()) {
      throw new AgentError(
        'NOT_CONFIGURED',
        'DATABASE_URL must be configured before syncing knowledge sources.'
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      throw new AgentError('VALIDATION_ERROR', 'Invalid JSON body.');
    }

    const parsed = SyncSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AgentError('VALIDATION_ERROR', 'Invalid sync request.');
    }

    const docs =
      parsed.data.source === 'portfolio'
        ? buildPortfolioKnowledgeDocuments()
        : await fetchGitHubKnowledgeDocuments({ repos: parsed.data.repos, includePrivate: false });

    const report = await syncKnowledgeDocuments(docs, {
      force: parsed.data.force,
      skipEmbeddings: !getServerEnv().GOOGLE_GENERATIVE_AI_API_KEY,
    });

    await writeAdminAuditLog({
      actor: session.email,
      action: `knowledge.sync.${parsed.data.source}`,
      target: parsed.data.source,
      metadata: {
        total: report.total,
        inserted: report.inserted,
        updated: report.updated,
        skipped: report.skipped,
        embedded: report.totalEmbedded,
      },
    });

    return NextResponse.json({ success: true, report });
  } catch (error) {
    const { status, body } = toSafeErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
