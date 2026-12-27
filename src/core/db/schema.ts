import {
  boolean,
  customType,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  vector,
} from 'drizzle-orm/pg-core';
import { EMBEDDING_DIMENSIONS } from '../ai/config';

const tsvector = customType<{ data: string }>({
  dataType() {
    return 'tsvector';
  },
});

export type KnowledgeSourceType = 'manual' | 'cv_pdf' | 'github' | 'portfolio_json';
export type KnowledgeLanguage = 'ar' | 'en' | 'both';
export type KnowledgeVisibility = 'public' | 'private';
export type KnowledgeCategory =
  | 'profile'
  | 'experience'
  | 'project'
  | 'skill'
  | 'certificate'
  | 'service'
  | 'faq'
  | 'cv'
  | 'goal'
  | 'other';

export interface StoredCitation {
  documentId: string;
  title: string;
  category: KnowledgeCategory;
  sourceUrl?: string;
  similarity?: number;
}

export interface StoredToolTrace {
  toolName: string;
  summary: string;
  durationMs?: number;
}

export const knowledgeDocuments = pgTable(
  'knowledge_documents',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sourceType: text('source_type').$type<KnowledgeSourceType>().notNull(),
    externalKey: text('external_key').unique(),
    title: text('title').notNull(),
    language: text('language').$type<KnowledgeLanguage>().notNull().default('both'),
    visibility: text('visibility').$type<KnowledgeVisibility>().notNull().default('public'),
    category: text('category').$type<KnowledgeCategory>().notNull().default('other'),
    isActive: boolean('is_active').notNull().default(true),
    sourceUrl: text('source_url'),
    contentHash: text('content_hash'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    index('knowledge_documents_visibility_active_idx').on(
      table.visibility,
      table.isActive,
      table.category
    ),
  ]
);

export const knowledgeChunks = pgTable(
  'knowledge_chunks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    documentId: uuid('document_id')
      .notNull()
      .references(() => knowledgeDocuments.id, { onDelete: 'cascade' }),
    chunkIndex: integer('chunk_index').notNull(),
    content: text('content').notNull(),
    tokenCount: integer('token_count').notNull().default(0),
    visibility: text('visibility').$type<KnowledgeVisibility>().notNull().default('public'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    embedding: vector('embedding', { dimensions: EMBEDDING_DIMENSIONS }),
    tsv: tsvector('tsv'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [
    uniqueIndex('knowledge_chunks_doc_idx_uniq').on(table.documentId, table.chunkIndex),
    index('knowledge_chunks_visibility_doc_idx').on(table.visibility, table.documentId),
    index('knowledge_chunks_embedding_hnsw_idx').using(
      'hnsw',
      table.embedding.op('vector_cosine_ops')
    ),
    index('knowledge_chunks_tsv_gin_idx').using('gin', table.tsv),
  ]
);

export const agentSettings = pgTable('agent_settings', {
  id: text('id').primaryKey().default('default'),
  enabled: boolean('enabled').notNull().default(true),
  activeProvider: text('active_provider').$type<'google' | 'groq'>().notNull().default('google'),
  activeModel: text('active_model').notNull().default('gemini-3.5-flash-lite'),
  fallbackEnabled: boolean('fallback_enabled').notNull().default(true),
  personaAr: text('persona_ar').notNull().default(''),
  personaEn: text('persona_en').notNull().default(''),
  tone: text('tone')
    .$type<'formal' | 'professional_warm' | 'concise'>()
    .notNull()
    .default('professional_warm'),
  systemRules: text('system_rules').notNull().default(''),
  maxOutputTokens: integer('max_output_tokens').notNull().default(1200),
  dailyTokenBudget: integer('daily_token_budget').notNull().default(250000),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const chatSessions = pgTable(
  'chat_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    visitorHash: text('visitor_hash').notNull(),
    locale: text('locale').$type<'ar' | 'en'>().notNull().default('en'),
    visitorType: text('visitor_type')
      .$type<'recruiter' | 'client' | 'general'>()
      .notNull()
      .default('general'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  },
  table => [
    index('chat_sessions_created_at_idx').on(table.createdAt),
    index('chat_sessions_expires_at_idx').on(table.expiresAt),
  ]
);

export const chatMessages = pgTable(
  'chat_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => chatSessions.id, { onDelete: 'cascade' }),
    role: text('role').$type<'user' | 'assistant' | 'tool'>().notNull(),
    content: text('content').notNull(),
    citations: jsonb('citations').$type<StoredCitation[]>().notNull().default([]),
    toolCalls: jsonb('tool_calls').$type<StoredToolTrace[]>().notNull().default([]),
    inputTokens: integer('input_tokens').notNull().default(0),
    outputTokens: integer('output_tokens').notNull().default(0),
    latencyMs: integer('latency_ms').notNull().default(0),
    feedback: text('feedback').$type<'up' | 'down'>(),
    provider: text('provider'),
    model: text('model'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [index('chat_messages_session_created_idx').on(table.sessionId, table.createdAt)]
);

export const knowledgeGaps = pgTable(
  'knowledge_gaps',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    anonymizedQuestion: text('anonymized_question').notNull(),
    questionHash: text('question_hash').notNull().unique(),
    topSimilarity: real('top_similarity').notNull().default(0),
    occurrences: integer('occurrences').notNull().default(1),
    resolved: boolean('resolved').notNull().default(false),
    lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [index('knowledge_gaps_resolved_occ_idx').on(table.resolved, table.occurrences)]
);

export const dailyUsageMetrics = pgTable('daily_usage_metrics', {
  date: date('date').primaryKey(),
  conversations: integer('conversations').notNull().default(0),
  messages: integer('messages').notNull().default(0),
  inputTokens: integer('input_tokens').notNull().default(0),
  outputTokens: integer('output_tokens').notNull().default(0),
  estimatedCostUsd: numeric('estimated_cost_usd', { precision: 10, scale: 6 })
    .notNull()
    .default('0'),
  totalLatencyMs: integer('total_latency_ms').notNull().default(0),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const adminAuditLogs = pgTable(
  'admin_audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    actor: text('actor').notNull(),
    action: text('action').notNull(),
    target: text('target'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  table => [index('admin_audit_logs_created_at_idx').on(table.createdAt)]
);

export const rateLimitBuckets = pgTable('rate_limit_buckets', {
  bucketKey: text('bucket_key').primaryKey(),
  windowStart: timestamp('window_start', { withTimezone: true }).notNull().defaultNow(),
  count: integer('count').notNull().default(1),
});

export type KnowledgeDocumentRow = typeof knowledgeDocuments.$inferSelect;
export type KnowledgeChunkRow = typeof knowledgeChunks.$inferSelect;
export type AgentSettingsRow = typeof agentSettings.$inferSelect;
export type ChatSessionRow = typeof chatSessions.$inferSelect;
export type ChatMessageRow = typeof chatMessages.$inferSelect;
export type KnowledgeGapRow = typeof knowledgeGaps.$inferSelect;
export type DailyUsageMetricRow = typeof dailyUsageMetrics.$inferSelect;
