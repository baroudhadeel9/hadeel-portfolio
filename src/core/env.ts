import 'server-only';
import { z } from 'zod';
import { AI_PROVIDERS, DEFAULT_CHAT_MODELS, DEFAULT_EMBEDDING_MODEL } from './ai/config';

const ServerEnvSchema = z.object({
  DATABASE_URL: z.string().min(1).optional(),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1).optional(),
  GROQ_API_KEY: z.string().min(1).optional(),
  AI_PRIMARY_PROVIDER: z.enum(AI_PROVIDERS).optional(),
  AI_CHAT_MODEL: z.string().min(1).optional(),
  AI_EMBEDDING_MODEL: z.string().min(1).optional(),
  GROQ_MODEL: z.string().min(1).optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD_HASH: z.string().min(1).optional(),
  ADMIN_SESSION_SECRET: z.string().min(32).optional(),
  VISITOR_HASH_SALT: z.string().min(16).optional(),
  GITHUB_TOKEN: z.string().min(1).optional(),
  NODE_ENV: z.enum(['development', 'test', 'production']).optional(),
});

export type ServerEnv = z.infer<typeof ServerEnvSchema>;

function emptyToUndefined(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

/**
 * Reads and validates server-only environment variables without throwing when optional
 * AI/DB credentials are absent. Individual subsystems fail closed when invoked.
 */
export function getServerEnv(source: Record<string, string | undefined> = process.env): ServerEnv {
  const candidate = {
    DATABASE_URL: emptyToUndefined(source.DATABASE_URL),
    GOOGLE_GENERATIVE_AI_API_KEY: emptyToUndefined(source.GOOGLE_GENERATIVE_AI_API_KEY),
    GROQ_API_KEY: emptyToUndefined(source.GROQ_API_KEY),
    AI_PRIMARY_PROVIDER: emptyToUndefined(source.AI_PRIMARY_PROVIDER),
    AI_CHAT_MODEL: emptyToUndefined(source.AI_CHAT_MODEL),
    AI_EMBEDDING_MODEL: emptyToUndefined(source.AI_EMBEDDING_MODEL),
    GROQ_MODEL: emptyToUndefined(source.GROQ_MODEL),
    ADMIN_EMAIL: emptyToUndefined(source.ADMIN_EMAIL),
    ADMIN_PASSWORD_HASH: emptyToUndefined(source.ADMIN_PASSWORD_HASH),
    ADMIN_SESSION_SECRET: emptyToUndefined(source.ADMIN_SESSION_SECRET),
    VISITOR_HASH_SALT: emptyToUndefined(source.VISITOR_HASH_SALT),
    GITHUB_TOKEN: emptyToUndefined(source.GITHUB_TOKEN),
    NODE_ENV: emptyToUndefined(source.NODE_ENV),
  };

  const parsed = ServerEnvSchema.safeParse(candidate);
  if (!parsed.success) {
    // Only return structurally valid keys; avoid printing raw secret values
    return {
      NODE_ENV:
        candidate.NODE_ENV === 'production' || candidate.NODE_ENV === 'test'
          ? candidate.NODE_ENV
          : 'development',
    };
  }
  return parsed.data;
}

export interface AgentSystemCapabilities {
  databaseConfigured: boolean;
  googleConfigured: boolean;
  groqConfigured: boolean;
  adminAuthConfigured: boolean;
  primaryProvider: 'google' | 'groq';
  chatModel: string;
  embeddingModel: string;
}

export function getAgentCapabilities(
  source: Record<string, string | undefined> = process.env
): AgentSystemCapabilities {
  const env = getServerEnv(source);
  const googleConfigured = Boolean(env.GOOGLE_GENERATIVE_AI_API_KEY);
  const groqConfigured = Boolean(env.GROQ_API_KEY);
  const primaryProvider =
    env.AI_PRIMARY_PROVIDER ?? (googleConfigured ? 'google' : groqConfigured ? 'groq' : 'google');
  const chatModel =
    primaryProvider === 'groq'
      ? (env.GROQ_MODEL ?? env.AI_CHAT_MODEL ?? DEFAULT_CHAT_MODELS.groq)
      : (env.AI_CHAT_MODEL ?? DEFAULT_CHAT_MODELS.google);

  return {
    databaseConfigured: Boolean(env.DATABASE_URL),
    googleConfigured,
    groqConfigured,
    adminAuthConfigured: Boolean(
      env.ADMIN_EMAIL && env.ADMIN_PASSWORD_HASH && env.ADMIN_SESSION_SECRET
    ),
    primaryProvider,
    chatModel,
    embeddingModel: env.AI_EMBEDDING_MODEL ?? DEFAULT_EMBEDDING_MODEL,
  };
}
