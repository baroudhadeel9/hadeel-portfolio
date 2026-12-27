export type AgentErrorCode =
  | 'NOT_CONFIGURED'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'RATE_LIMITED'
  | 'BUDGET_EXCEEDED'
  | 'AGENT_DISABLED'
  | 'PROMPT_REJECTED'
  | 'VALIDATION_ERROR'
  | 'PROVIDER_ERROR'
  | 'DATABASE_ERROR'
  | 'INTERNAL_ERROR';

const STATUS_BY_CODE: Record<AgentErrorCode, number> = {
  NOT_CONFIGURED: 503,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  RATE_LIMITED: 429,
  BUDGET_EXCEEDED: 429,
  AGENT_DISABLED: 503,
  PROMPT_REJECTED: 400,
  VALIDATION_ERROR: 400,
  PROVIDER_ERROR: 502,
  DATABASE_ERROR: 503,
  INTERNAL_ERROR: 500,
};

/**
 * Typed domain error for server-side AI agent, database, and security operations.
 * `publicMessage` is safe to serialize to HTTP clients; internal details stay in server logs.
 */
export class AgentError extends Error {
  readonly code: AgentErrorCode;
  readonly status: number;
  readonly publicMessage: string;

  constructor(code: AgentErrorCode, publicMessage: string, options?: { cause?: unknown }) {
    super(publicMessage, options);
    this.name = 'AgentError';
    this.code = code;
    this.status = STATUS_BY_CODE[code];
    this.publicMessage = publicMessage;
  }
}

export interface SafeErrorPayload {
  success: false;
  code: AgentErrorCode;
  error: string;
}

/**
 * Converts any unknown thrown value into a safe HTTP status and payload without leaking
 * stack traces, connection strings, or API keys.
 */
export function toSafeErrorResponse(error: unknown): {
  status: number;
  body: SafeErrorPayload;
} {
  if (error instanceof AgentError) {
    return {
      status: error.status,
      body: {
        success: false,
        code: error.code,
        error: error.publicMessage,
      },
    };
  }

  return {
    status: 500,
    body: {
      success: false,
      code: 'INTERNAL_ERROR',
      error: 'An unexpected server error occurred.',
    },
  };
}
