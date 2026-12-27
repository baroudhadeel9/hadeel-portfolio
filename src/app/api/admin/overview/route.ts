import { NextRequest, NextResponse } from 'next/server';
import { desc, sql } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '@/core/db/client';
import {
  adminAuditLogs,
  dailyUsageMetrics,
  knowledgeDocuments,
  knowledgeGaps,
} from '@/core/db/schema';
import { getAgentCapabilities } from '@/core/env';
import { toSafeErrorResponse } from '@/core/ai/errors';
import { requireAdminRequest } from '@/core/security/admin-guard';

export async function GET(req: NextRequest) {
  try {
    requireAdminRequest(req);
    const capabilities = getAgentCapabilities();

    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        success: true,
        databaseConfigured: false,
        capabilities,
        totals: {
          conversations: 0,
          messages: 0,
          inputTokens: 0,
          outputTokens: 0,
          estimatedCostUsd: 0,
          avgLatencyMs: 0,
          documentCount: 0,
        },
        daily: [],
        gaps: [],
        auditLogs: [],
      });
    }

    const db = getDb();
    const [daily, [docStats], gaps, auditLogs] = await Promise.all([
      db.select().from(dailyUsageMetrics).orderBy(desc(dailyUsageMetrics.date)).limit(14),
      db.select({ count: sql<number>`count(*)::int` }).from(knowledgeDocuments),
      db
        .select()
        .from(knowledgeGaps)
        .orderBy(
          knowledgeGaps.resolved,
          desc(knowledgeGaps.occurrences),
          desc(knowledgeGaps.lastSeenAt)
        )
        .limit(20),
      db
        .select({
          id: adminAuditLogs.id,
          actor: adminAuditLogs.actor,
          action: adminAuditLogs.action,
          target: adminAuditLogs.target,
          createdAt: adminAuditLogs.createdAt,
        })
        .from(adminAuditLogs)
        .orderBy(desc(adminAuditLogs.createdAt))
        .limit(15),
    ]);

    let conversations = 0;
    let messages = 0;
    let inputTokens = 0;
    let outputTokens = 0;
    let estimatedCostUsd = 0;
    let totalLatencyMs = 0;

    for (const row of daily) {
      conversations += row.conversations;
      messages += row.messages;
      inputTokens += row.inputTokens;
      outputTokens += row.outputTokens;
      estimatedCostUsd += Number(row.estimatedCostUsd) || 0;
      totalLatencyMs += row.totalLatencyMs;
    }

    return NextResponse.json({
      success: true,
      databaseConfigured: true,
      capabilities,
      totals: {
        conversations,
        messages,
        inputTokens,
        outputTokens,
        estimatedCostUsd: Number(estimatedCostUsd.toFixed(4)),
        avgLatencyMs: messages > 0 ? Math.round(totalLatencyMs / messages) : 0,
        documentCount: docStats?.count ?? 0,
      },
      daily: daily.map(d => ({
        date: d.date,
        conversations: d.conversations,
        messages: d.messages,
        inputTokens: d.inputTokens,
        outputTokens: d.outputTokens,
        estimatedCostUsd: Number(d.estimatedCostUsd) || 0,
      })),
      gaps,
      auditLogs,
    });
  } catch (error) {
    const { status, body } = toSafeErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
