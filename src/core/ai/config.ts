/**
 * Centralized AI model registry and cost estimation helpers.
 * Model IDs are verified against the installed `@ai-sdk/google` v4.0.149 model catalog
 * and Groq OpenAI-compatible catalog; override anytime via env or `agent_settings`.
 */

export const AI_PROVIDERS = ['google', 'groq'] as const;
export type AIProviderId = (typeof AI_PROVIDERS)[number];

/**
 * Vector size for `knowledge_chunks.embedding`.
 * Matches Google's `gemini-embedding-001` configured with Matryoshka `outputDimensionality: 768`.
 */
export const EMBEDDING_DIMENSIONS = 768 as const;
export const DEFAULT_EMBEDDING_MODEL = 'gemini-embedding-001' as const;

export const DEFAULT_CHAT_MODELS: Record<AIProviderId, string> = {
  google: 'gemini-3.5-flash-lite',
  groq: 'openai/gpt-oss-120b',
};

export interface ModelDescriptor {
  provider: AIProviderId;
  id: string;
  label: string;
  /** USD per 1M input tokens (estimate for analytics dashboard; verify live pricing). */
  estimatedInputUsdPer1M: number;
  /** USD per 1M output tokens (estimate for analytics dashboard; verify live pricing). */
  estimatedOutputUsdPer1M: number;
}

export const CATALOG_CHAT_MODELS: readonly ModelDescriptor[] = [
  {
    provider: 'google',
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite (Default · Fast & Low Cost)',
    estimatedInputUsdPer1M: 0.3,
    estimatedOutputUsdPer1M: 2.5,
  },
  {
    provider: 'google',
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash (Higher Reasoning)',
    estimatedInputUsdPer1M: 1.5,
    estimatedOutputUsdPer1M: 7.5,
  },
  {
    provider: 'google',
    id: 'gemini-2.5-flash-lite',
    label: 'Gemini 2.5 Flash-Lite',
    estimatedInputUsdPer1M: 0.1,
    estimatedOutputUsdPer1M: 0.4,
  },
  {
    provider: 'google',
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash',
    estimatedInputUsdPer1M: 0.3,
    estimatedOutputUsdPer1M: 2.5,
  },
  {
    provider: 'groq',
    id: 'openai/gpt-oss-120b',
    label: 'Groq GPT-OSS 120B (Fallback)',
    estimatedInputUsdPer1M: 0.15,
    estimatedOutputUsdPer1M: 0.6,
  },
  {
    provider: 'groq',
    id: 'openai/gpt-oss-20b',
    label: 'Groq GPT-OSS 20B (Fast Fallback)',
    estimatedInputUsdPer1M: 0.08,
    estimatedOutputUsdPer1M: 0.3,
  },
] as const;

export const ALLOWED_AGENT_TONES = ['formal', 'professional_warm', 'concise'] as const;
export type AgentTone = (typeof ALLOWED_AGENT_TONES)[number];

export const GROQ_OPENAI_BASE_URL = 'https://api.groq.com/openai/v1';

/**
 * Computes an estimated USD cost for analytics tracking based on known model rates.
 * Returns 0 if a custom model ID is not in `CATALOG_CHAT_MODELS`.
 */
export function estimateTokenCostUsd(
  provider: AIProviderId,
  modelId: string,
  inputTokens: number,
  outputTokens: number
): number {
  const safeInput = Math.max(0, Number.isFinite(inputTokens) ? inputTokens : 0);
  const safeOutput = Math.max(0, Number.isFinite(outputTokens) ? outputTokens : 0);
  const entry = CATALOG_CHAT_MODELS.find(m => m.provider === provider && m.id === modelId);
  if (!entry) return 0;

  const cost =
    (safeInput / 1_000_000) * entry.estimatedInputUsdPer1M +
    (safeOutput / 1_000_000) * entry.estimatedOutputUsdPer1M;
  return Number(cost.toFixed(6));
}

export function isAllowedModelForProvider(provider: AIProviderId, modelId: string): boolean {
  return CATALOG_CHAT_MODELS.some(m => m.provider === provider && m.id === modelId);
}
