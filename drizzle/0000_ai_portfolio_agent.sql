-- AI Portfolio Agent — Initial PostgreSQL + pgvector Migration
-- Compatible with Supabase, Neon, Vercel Postgres, and self-hosted PostgreSQL 15+.
-- Safe to run multiple times (idempotent IF NOT EXISTS guards).

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS vector;

-- 1. Knowledge Documents (Source of truth for RAG ingestion)
CREATE TABLE IF NOT EXISTS "knowledge_documents" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "source_type" text NOT NULL CHECK ("source_type" IN ('manual', 'cv_pdf', 'github', 'portfolio_json')),
  "external_key" text UNIQUE,
  "title" text NOT NULL,
  "language" text NOT NULL DEFAULT 'both' CHECK ("language" IN ('ar', 'en', 'both')),
  "visibility" text NOT NULL DEFAULT 'public' CHECK ("visibility" IN ('public', 'private')),
  "category" text NOT NULL DEFAULT 'other' CHECK ("category" IN ('profile', 'experience', 'project', 'skill', 'certificate', 'service', 'faq', 'cv', 'goal', 'other')),
  "is_active" boolean NOT NULL DEFAULT true,
  "source_url" text,
  "content_hash" text,
  "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "knowledge_documents_visibility_active_idx"
  ON "knowledge_documents" ("visibility", "is_active", "category");

-- 2. Knowledge Chunks (Hybrid Vector + Full-Text Search index)
-- NOTE: visibility is denormalized intentionally so retrieval queries enforce public-only isolation in SQL.
-- Vector dimension (768) matches gemini-embedding-001 configured with outputDimensionality = 768 (MRL).
CREATE TABLE IF NOT EXISTS "knowledge_chunks" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "document_id" uuid NOT NULL REFERENCES "knowledge_documents"("id") ON DELETE CASCADE,
  "chunk_index" integer NOT NULL,
  "content" text NOT NULL,
  "token_count" integer NOT NULL DEFAULT 0,
  "visibility" text NOT NULL DEFAULT 'public' CHECK ("visibility" IN ('public', 'private')),
  "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "embedding" vector(768),
  "tsv" tsvector GENERATED ALWAYS AS (to_tsvector('simple', coalesce("content", ''))) STORED,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS "knowledge_chunks_doc_idx_uniq"
  ON "knowledge_chunks" ("document_id", "chunk_index");

CREATE INDEX IF NOT EXISTS "knowledge_chunks_visibility_doc_idx"
  ON "knowledge_chunks" ("visibility", "document_id");

CREATE INDEX IF NOT EXISTS "knowledge_chunks_embedding_hnsw_idx"
  ON "knowledge_chunks" USING hnsw ("embedding" vector_cosine_ops)
  WHERE "visibility" = 'public' AND "embedding" IS NOT NULL;

CREATE INDEX IF NOT EXISTS "knowledge_chunks_tsv_gin_idx"
  ON "knowledge_chunks" USING gin ("tsv");

-- 3. Live Agent Settings (Editable via /admin/agent without redeploying code)
CREATE TABLE IF NOT EXISTS "agent_settings" (
  "id" text PRIMARY KEY DEFAULT 'default' NOT NULL,
  "enabled" boolean NOT NULL DEFAULT true,
  "active_provider" text NOT NULL DEFAULT 'google' CHECK ("active_provider" IN ('google', 'groq')),
  "active_model" text NOT NULL DEFAULT 'gemini-3.5-flash-lite',
  "fallback_enabled" boolean NOT NULL DEFAULT true,
  "persona_ar" text NOT NULL DEFAULT '',
  "persona_en" text NOT NULL DEFAULT '',
  "tone" text NOT NULL DEFAULT 'professional_warm' CHECK ("tone" IN ('formal', 'professional_warm', 'concise')),
  "system_rules" text NOT NULL DEFAULT '',
  "max_output_tokens" integer NOT NULL DEFAULT 1200 CHECK ("max_output_tokens" BETWEEN 128 AND 4096),
  "daily_token_budget" integer NOT NULL DEFAULT 250000 CHECK ("daily_token_budget" >= 0),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

-- 4. Anonymized Chat Sessions
CREATE TABLE IF NOT EXISTS "chat_sessions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "visitor_hash" text NOT NULL,
  "locale" text NOT NULL DEFAULT 'en' CHECK ("locale" IN ('ar', 'en')),
  "visitor_type" text NOT NULL DEFAULT 'general' CHECK ("visitor_type" IN ('recruiter', 'client', 'general')),
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "expires_at" timestamptz NOT NULL DEFAULT (now() + interval '7 days')
);

CREATE INDEX IF NOT EXISTS "chat_sessions_created_at_idx" ON "chat_sessions" ("created_at");
CREATE INDEX IF NOT EXISTS "chat_sessions_expires_at_idx" ON "chat_sessions" ("expires_at");

-- 5. Chat Messages (Usage, citations, tool trace, and user feedback)
CREATE TABLE IF NOT EXISTS "chat_messages" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "session_id" uuid NOT NULL REFERENCES "chat_sessions"("id") ON DELETE CASCADE,
  "role" text NOT NULL CHECK ("role" IN ('user', 'assistant', 'tool')),
  "content" text NOT NULL,
  "citations" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "tool_calls" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "input_tokens" integer NOT NULL DEFAULT 0,
  "output_tokens" integer NOT NULL DEFAULT 0,
  "latency_ms" integer NOT NULL DEFAULT 0,
  "feedback" text CHECK ("feedback" IN ('up', 'down')),
  "provider" text,
  "model" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "chat_messages_session_created_idx"
  ON "chat_messages" ("session_id", "created_at");

-- 6. Knowledge Gaps (Low-similarity questions for admin review)
CREATE TABLE IF NOT EXISTS "knowledge_gaps" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "anonymized_question" text NOT NULL,
  "question_hash" text NOT NULL UNIQUE,
  "top_similarity" real NOT NULL DEFAULT 0,
  "occurrences" integer NOT NULL DEFAULT 1,
  "resolved" boolean NOT NULL DEFAULT false,
  "last_seen_at" timestamptz NOT NULL DEFAULT now(),
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "knowledge_gaps_resolved_occ_idx"
  ON "knowledge_gaps" ("resolved", "occurrences" DESC);

-- 7. Daily Usage & Cost Rollups
CREATE TABLE IF NOT EXISTS "daily_usage_metrics" (
  "date" date PRIMARY KEY NOT NULL,
  "conversations" integer NOT NULL DEFAULT 0,
  "messages" integer NOT NULL DEFAULT 0,
  "input_tokens" integer NOT NULL DEFAULT 0,
  "output_tokens" integer NOT NULL DEFAULT 0,
  "estimated_cost_usd" numeric(10, 6) NOT NULL DEFAULT '0',
  "total_latency_ms" integer NOT NULL DEFAULT 0,
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

-- 8. Admin Audit Logs
CREATE TABLE IF NOT EXISTS "admin_audit_logs" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "actor" text NOT NULL,
  "action" text NOT NULL,
  "target" text,
  "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "admin_audit_logs_created_at_idx"
  ON "admin_audit_logs" ("created_at" DESC);

-- 9. Distributed Rate-Limit Buckets (Zero external Redis required)
CREATE TABLE IF NOT EXISTS "rate_limit_buckets" (
  "bucket_key" text PRIMARY KEY NOT NULL,
  "window_start" timestamptz NOT NULL DEFAULT now(),
  "count" integer NOT NULL DEFAULT 1
);

-- Seed single default settings row (idempotent)
INSERT INTO "agent_settings" ("id") VALUES ('default') ON CONFLICT ("id") DO NOTHING;
