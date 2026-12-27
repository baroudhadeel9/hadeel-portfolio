// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { resolveChatModel, resolveEmbeddingModel } from '@/core/ai/provider';
import {
  DEFAULT_CHAT_MODELS,
  DEFAULT_EMBEDDING_MODEL,
  EMBEDDING_DIMENSIONS,
  estimateTokenCostUsd,
  isAllowedModelForProvider,
} from '@/core/ai/config';
import { AgentError, toSafeErrorResponse } from '@/core/ai/errors';
import { getAgentCapabilities } from '@/core/env';

describe('AI provider adapter & config', () => {
  it('resolves Google Gemini as primary when configured', () => {
    const resolved = resolveChatModel({
      env: { GOOGLE_GENERATIVE_AI_API_KEY: 'test-gemini-key' },
    });
    expect(resolved.provider).toBe('google');
    expect(resolved.modelId).toBe(DEFAULT_CHAT_MODELS.google);
    expect(resolved.usedFallback).toBe(false);
    expect(resolved.model).toBeDefined();
  });

  it('falls back to Groq when Google key is absent and fallback is allowed', () => {
    const resolved = resolveChatModel({
      preferredProvider: 'google',
      allowFallback: true,
      env: { GROQ_API_KEY: 'test-groq-key' },
    });
    expect(resolved.provider).toBe('groq');
    expect(resolved.modelId).toBe(DEFAULT_CHAT_MODELS.groq);
    expect(resolved.usedFallback).toBe(true);
  });

  it('fails closed when preferred provider key is missing and fallback is disabled', () => {
    expect(() =>
      resolveChatModel({
        preferredProvider: 'google',
        allowFallback: false,
        env: { GROQ_API_KEY: 'test-groq-key' },
      })
    ).toThrowError(AgentError);
  });

  it('fails closed when no provider keys exist at all', () => {
    expect(() => resolveChatModel({ env: {} })).toThrowError(AgentError);
    expect(() => resolveEmbeddingModel({ env: {} })).toThrowError(AgentError);
  });

  it('resolves Gemini embedding model matching 768 pgvector dimension config', () => {
    const emb = resolveEmbeddingModel({
      env: { GOOGLE_GENERATIVE_AI_API_KEY: 'test-gemini-key' },
    });
    expect(emb.provider).toBe('google');
    expect(emb.modelId).toBe(DEFAULT_EMBEDDING_MODEL);
    expect(EMBEDDING_DIMENSIONS).toBe(768);
  });

  it('estimates USD cost accurately for cataloged models and returns 0 for unknown IDs', () => {
    expect(estimateTokenCostUsd('google', 'gemini-3.5-flash-lite', 1_000_000, 1_000_000)).toBe(2.8);
    expect(estimateTokenCostUsd('google', 'unknown-custom-model', 1000, 1000)).toBe(0);
    expect(isAllowedModelForProvider('google', 'gemini-3.5-flash-lite')).toBe(true);
    expect(isAllowedModelForProvider('groq', 'gemini-3.5-flash-lite')).toBe(false);
  });

  it('reports capabilities accurately without leaking secrets', () => {
    const caps = getAgentCapabilities({
      GOOGLE_GENERATIVE_AI_API_KEY: 'secret-value',
      DATABASE_URL: 'postgresql://user:pass@localhost/db',
    });
    expect(caps.googleConfigured).toBe(true);
    expect(caps.groqConfigured).toBe(false);
    expect(caps.databaseConfigured).toBe(true);
    expect(caps.adminAuthConfigured).toBe(false);
    expect(JSON.stringify(caps)).not.toContain('secret-value');
    expect(JSON.stringify(caps)).not.toContain('pass@localhost');
  });

  it('sanitizes unexpected errors in toSafeErrorResponse', () => {
    const safe = toSafeErrorResponse(new Error('secret db password leak'));
    expect(safe.status).toBe(500);
    expect(safe.body.code).toBe('INTERNAL_ERROR');
    expect(safe.body.error).not.toContain('password');
  });
});
