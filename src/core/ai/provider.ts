import 'server-only';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { EmbeddingModel, LanguageModel } from 'ai';
import {
  DEFAULT_CHAT_MODELS,
  DEFAULT_EMBEDDING_MODEL,
  GROQ_OPENAI_BASE_URL,
  type AIProviderId,
} from './config';
import { AgentError } from './errors';
import { getServerEnv } from '../env';

export interface ResolvedChatModel {
  provider: AIProviderId;
  modelId: string;
  model: LanguageModel;
  usedFallback: boolean;
}

export interface ResolvedEmbeddingModel {
  provider: 'google';
  modelId: string;
  model: EmbeddingModel;
}

export interface ResolveChatModelOptions {
  preferredProvider?: AIProviderId;
  preferredModelId?: string;
  allowFallback?: boolean;
  env?: Record<string, string | undefined>;
}

function buildChatModel(
  provider: AIProviderId,
  modelId: string,
  env: ReturnType<typeof getServerEnv>
): LanguageModel | null {
  if (provider === 'google') {
    if (!env.GOOGLE_GENERATIVE_AI_API_KEY) return null;
    const google = createGoogleGenerativeAI({ apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY });
    return google(modelId);
  }

  if (provider === 'groq') {
    if (!env.GROQ_API_KEY) return null;
    const groq = createOpenAICompatible({
      name: 'groq',
      baseURL: GROQ_OPENAI_BASE_URL,
      apiKey: env.GROQ_API_KEY,
    });
    return groq.chatModel(modelId);
  }

  return null;
}

/**
 * Resolves the active chat model through a provider-agnostic adapter.
 * Swapping from Google Gemini to Groq (or future providers) requires no changes in agent logic.
 */
export function resolveChatModel(options: ResolveChatModelOptions = {}): ResolvedChatModel {
  const env = getServerEnv(options.env);
  const primaryProvider: AIProviderId =
    options.preferredProvider ??
    env.AI_PRIMARY_PROVIDER ??
    (env.GOOGLE_GENERATIVE_AI_API_KEY ? 'google' : env.GROQ_API_KEY ? 'groq' : 'google');

  const primaryModelId =
    options.preferredModelId ??
    (primaryProvider === 'groq'
      ? (env.GROQ_MODEL ?? env.AI_CHAT_MODEL ?? DEFAULT_CHAT_MODELS.groq)
      : (env.AI_CHAT_MODEL ?? DEFAULT_CHAT_MODELS.google));

  const primaryModel = buildChatModel(primaryProvider, primaryModelId, env);
  if (primaryModel) {
    return {
      provider: primaryProvider,
      modelId: primaryModelId,
      model: primaryModel,
      usedFallback: false,
    };
  }

  const allowFallback = options.allowFallback ?? true;
  if (allowFallback) {
    const fallbackProvider: AIProviderId = primaryProvider === 'google' ? 'groq' : 'google';
    const fallbackModelId =
      fallbackProvider === 'groq'
        ? (env.GROQ_MODEL ?? DEFAULT_CHAT_MODELS.groq)
        : (env.AI_CHAT_MODEL ?? DEFAULT_CHAT_MODELS.google);
    const fallbackModel = buildChatModel(fallbackProvider, fallbackModelId, env);
    if (fallbackModel) {
      return {
        provider: fallbackProvider,
        modelId: fallbackModelId,
        model: fallbackModel,
        usedFallback: true,
      };
    }
  }

  throw new AgentError(
    'NOT_CONFIGURED',
    'No AI provider API key is configured. Set GOOGLE_GENERATIVE_AI_API_KEY or GROQ_API_KEY.'
  );
}

/**
 * Resolves the embedding model for semantic RAG indexing and queries.
 * Currently backed by Google Gemini (`gemini-embedding-001` at 768 Matryoshka dimensions).
 */
export function resolveEmbeddingModel(options?: {
  modelId?: string;
  env?: Record<string, string | undefined>;
}): ResolvedEmbeddingModel {
  const env = getServerEnv(options?.env);
  if (!env.GOOGLE_GENERATIVE_AI_API_KEY) {
    throw new AgentError(
      'NOT_CONFIGURED',
      'Embedding provider is not configured. Set GOOGLE_GENERATIVE_AI_API_KEY.'
    );
  }

  const modelId = options?.modelId ?? env.AI_EMBEDDING_MODEL ?? DEFAULT_EMBEDDING_MODEL;
  const google = createGoogleGenerativeAI({ apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY });

  return {
    provider: 'google',
    modelId,
    model: google.embeddingModel(modelId),
  };
}
