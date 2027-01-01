import 'server-only';
import { createHash } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '../db/client';
import {
  agentSettings,
  chatMessages,
  chatSessions,
  dailyUsageMetrics,
  knowledgeGaps,
  type AgentSettingsRow,
  type StoredCitation,
  type StoredToolTrace,
} from '../db/schema';
import { anonymizeQuestionText } from '../security/prompt-guard';
import {
  DEFAULT_CHAT_MODELS,
  estimateTokenCostUsd,
  type AIProviderId,
  type AgentTone,
} from './config';

export interface LiveAgentConfig {
  enabled: boolean;
  activeProvider: AIProviderId;
  activeModel: string;
  fallbackEnabled: boolean;
  personaAr: string;
  personaEn: string;
  tone: AgentTone;
  systemRules: string;
  maxOutputTokens: number;
  dailyTokenBudget: number;
}

export const DEFAULT_LIVE_AGENT_CONFIG: LiveAgentConfig = {
  enabled: true,
  activeProvider: 'google',
  activeModel: DEFAULT_CHAT_MODELS.google,
  fallbackEnabled: true,
  personaAr: '',
  personaEn: '',
  tone: 'professional_warm',
  systemRules: '',
  maxOutputTokens: 1200,
  dailyTokenBudget: 250_000,
};

function mapSettingsRow(row: AgentSettingsRow): LiveAgentConfig {
  return {
    enabled: row.enabled,
    activeProvider: row.activeProvider,
    activeModel: row.activeModel,
    fallbackEnabled: row.fallbackEnabled,
    personaAr: row.personaAr,
    personaEn: row.personaEn,
    tone: row.tone,
    systemRules: row.systemRules,
    maxOutputTokens: row.maxOutputTokens,
    dailyTokenBudget: row.dailyTokenBudget,
  };
}

/**
 * Reads live agent configuration from PostgreSQL; returns safe defaults if DB is unconfigured
 * or unreachable so the public portfolio never crashes on cold boots.
 */
export async function loadLiveAgentSettings(): Promise<LiveAgentConfig> {
  if (!isDatabaseConfigured()) return DEFAULT_LIVE_AGENT_CONFIG;

  try {
    const db = getDb();
    const [row] = await db
      .select()
      .from(agentSettings)
      .where(eq(agentSettings.id, 'default'))
      .limit(1);
    return row ? mapSettingsRow(row) : DEFAULT_LIVE_AGENT_CONFIG;
  } catch (error) {
    console.warn('Could not load agent_settings; using defaults:', error);
    return DEFAULT_LIVE_AGENT_CONFIG;
  }
}

function getUtcDateString(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Checks whether today's cumulative token usage stays within `dailyTokenBudget`.
 * A budget of `0` disables the cap.
 */
export async function isWithinDailyTokenBudget(dailyTokenBudget: number): Promise<boolean> {
  if (dailyTokenBudget <= 0 || !isDatabaseConfigured()) return true;

  try {
    const db = getDb();
    const today = getUtcDateString();
    const [row] = await db
      .select({
        inputTokens: dailyUsageMetrics.inputTokens,
        outputTokens: dailyUsageMetrics.outputTokens,
      })
      .from(dailyUsageMetrics)
      .where(eq(dailyUsageMetrics.date, today))
      .limit(1);

    if (!row) return true;
    return row.inputTokens + row.outputTokens < dailyTokenBudget;
  } catch (error) {
    console.warn('Token budget check failed; allowing request:', error);
    return true;
  }
}

/**
 * Ensures an anonymized chat session row exists and returns its UUID (or `null` without DB).
 */
export async function ensureChatSession(params: {
  sessionId?: string;
  visitorHash: string;
  locale: 'ar' | 'en';
  visitorType: 'recruiter' | 'client' | 'general';
}): Promise<string | null> {
  if (!isDatabaseConfigured()) return null;

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  try {
    const db = getDb();
    if (params.sessionId && uuidRegex.test(params.sessionId)) {
      const [existing] = await db
        .select({ id: chatSessions.id, visitorHash: chatSessions.visitorHash })
        .from(chatSessions)
        .where(eq(chatSessions.id, params.sessionId))
        .limit(1);
      // Session isolation: never attach a message to another visitor's session ID
      if (existing && existing.visitorHash === params.visitorHash) {
        return existing.id;
      }
    }

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const [created] = await db
      .insert(chatSessions)
      .values({
        visitorHash: params.visitorHash,
        locale: params.locale,
        visitorType: params.visitorType,
        expiresAt,
      })
      .returning({ id: chatSessions.id });

    if (created) {
      const today = getUtcDateString();
      await db
        .insert(dailyUsageMetrics)
        .values({ date: today, conversations: 1 })
        .onConflictDoUpdate({
          target: dailyUsageMetrics.date,
          set: {
            conversations: sql`${dailyUsageMetrics.conversations} + 1`,
            updatedAt: new Date(),
          },
        });
    }

    return created?.id ?? null;
  } catch (error) {
    console.warn('Could not persist chat session:', error);
    return null;
  }
}

/**
 * Persists a completed turn (user prompt + assistant reply + usage + latency) and updates daily rollups.
 */
export async function recordChatTurnAndMetrics(params: {
  /** Optional pre-generated UUID matching the `X-Agent-Message-Id` stream header for feedback. */
  assistantMessageId?: string;
  sessionId: string | null;
  userText: string;
  assistantText: string;
  citations: StoredCitation[];
  toolCalls: StoredToolTrace[];
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  provider: AIProviderId;
  model: string;
}): Promise<{ assistantMessageId: string | null }> {
  if (!isDatabaseConfigured()) return { assistantMessageId: null };

  try {
    const db = getDb();
    let assistantMessageId: string | null = null;

    if (params.sessionId) {
      await db.insert(chatMessages).values({
        sessionId: params.sessionId,
        role: 'user',
        content: params.userText.slice(0, 2500),
      });

      const [savedAssistant] = await db
        .insert(chatMessages)
        .values({
          ...(params.assistantMessageId ? { id: params.assistantMessageId } : {}),
          sessionId: params.sessionId,
          role: 'assistant',
          content: params.assistantText,
          citations: params.citations,
          toolCalls: params.toolCalls,
          inputTokens: Math.max(0, params.inputTokens),
          outputTokens: Math.max(0, params.outputTokens),
          latencyMs: Math.max(0, Math.round(params.latencyMs)),
          provider: params.provider,
          model: params.model,
        })
        .returning({ id: chatMessages.id });

      assistantMessageId = savedAssistant?.id ?? null;
    }

    const today = getUtcDateString();
    const costUsd = estimateTokenCostUsd(
      params.provider,
      params.model,
      params.inputTokens,
      params.outputTokens
    );

    await db
      .insert(dailyUsageMetrics)
      .values({
        date: today,
        messages: 1,
        inputTokens: Math.max(0, params.inputTokens),
        outputTokens: Math.max(0, params.outputTokens),
        estimatedCostUsd: costUsd.toFixed(6),
        totalLatencyMs: Math.max(0, Math.round(params.latencyMs)),
      })
      .onConflictDoUpdate({
        target: dailyUsageMetrics.date,
        set: {
          messages: sql`${dailyUsageMetrics.messages} + 1`,
          inputTokens: sql`${dailyUsageMetrics.inputTokens} + ${Math.max(0, params.inputTokens)}`,
          outputTokens: sql`${dailyUsageMetrics.outputTokens} + ${Math.max(0, params.outputTokens)}`,
          estimatedCostUsd: sql`(${dailyUsageMetrics.estimatedCostUsd}::numeric + ${costUsd})::numeric(10,6)`,
          totalLatencyMs: sql`${dailyUsageMetrics.totalLatencyMs} + ${Math.max(0, Math.round(params.latencyMs))}`,
          updatedAt: new Date(),
        },
      });

    return { assistantMessageId };
  } catch (error) {
    console.warn('Could not persist chat telemetry:', error);
    return { assistantMessageId: null };
  }
}

/**
 * Records or increments an anonymized knowledge-gap entry when retrieval coverage is low.
 */
export async function recordKnowledgeGap(
  rawQuestion: string,
  topSimilarity: number
): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;

  const anonymized = anonymizeQuestionText(rawQuestion);
  if (!anonymized) return false;

  const hash = createHash('sha256').update(anonymized.toLowerCase(), 'utf8').digest('hex');

  try {
    const db = getDb();
    await db
      .insert(knowledgeGaps)
      .values({
        anonymizedQuestion: anonymized,
        questionHash: hash,
        topSimilarity: Math.max(0, Math.min(1, topSimilarity)),
        occurrences: 1,
        resolved: false,
      })
      .onConflictDoUpdate({
        target: knowledgeGaps.questionHash,
        set: {
          occurrences: sql`${knowledgeGaps.occurrences} + 1`,
          topSimilarity: sql`LEAST(${knowledgeGaps.topSimilarity}, ${Math.max(0, Math.min(1, topSimilarity))})`,
          lastSeenAt: new Date(),
        },
      });
    return true;
  } catch (error) {
    console.warn('Could not record knowledge gap:', error);
    return false;
  }
}

/**
 * Saves visitor thumbs-up / thumbs-down feedback on an assistant message.
 */
export async function submitMessageFeedback(
  messageId: string,
  rating: 'up' | 'down'
): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;

  try {
    const db = getDb();
    const updated = await db
      .update(chatMessages)
      .set({ feedback: rating })
      .where(eq(chatMessages.id, messageId))
      .returning({ id: chatMessages.id });
    return updated.length > 0;
  } catch (error) {
    console.warn('Could not save feedback:', error);
    return false;
  }
}
