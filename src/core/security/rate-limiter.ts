import 'server-only';
import { sql } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '../db/client';

export interface DistributedRateLimitConfig {
  namespace: string;
  windowSeconds: number;
  maxRequests: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
  backend: 'postgres' | 'memory';
}

const memoryBuckets = new Map<string, { count: number; resetAtMs: number }>();

function checkMemoryBucket(
  bucketKey: string,
  windowSeconds: number,
  maxRequests: number
): RateLimitDecision {
  const now = Date.now();
  const existing = memoryBuckets.get(bucketKey);

  if (!existing || now >= existing.resetAtMs) {
    const resetAtMs = now + windowSeconds * 1000;
    memoryBuckets.set(bucketKey, { count: 1, resetAtMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      resetAt: new Date(resetAtMs),
      backend: 'memory',
    };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: new Date(existing.resetAtMs),
      backend: 'memory',
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    resetAt: new Date(existing.resetAtMs),
    backend: 'memory',
  };
}

/**
 * Checks a fixed/sliding window rate limit using PostgreSQL (`rate_limit_buckets`) when
 * configured so limits survive serverless cold starts across Vercel instances.
 * Falls back cleanly to in-memory tracking in local dev or when DB is unreachable.
 */
export async function checkDistributedRateLimit(
  identifierHash: string,
  config: DistributedRateLimitConfig
): Promise<RateLimitDecision> {
  const bucketKey = `${config.namespace}:${identifierHash}`;

  if (!isDatabaseConfigured()) {
    return checkMemoryBucket(bucketKey, config.windowSeconds, config.maxRequests);
  }

  try {
    const db = getDb();
    const result = await db.execute<{ count: number; window_start: string }>(sql`
      INSERT INTO "rate_limit_buckets" ("bucket_key", "window_start", "count")
      VALUES (${bucketKey}, now(), 1)
      ON CONFLICT ("bucket_key") DO UPDATE
      SET
        "count" = CASE
          WHEN now() - "rate_limit_buckets"."window_start" >= make_interval(secs => ${config.windowSeconds})
          THEN 1
          ELSE "rate_limit_buckets"."count" + 1
        END,
        "window_start" = CASE
          WHEN now() - "rate_limit_buckets"."window_start" >= make_interval(secs => ${config.windowSeconds})
          THEN now()
          ELSE "rate_limit_buckets"."window_start"
        END
      RETURNING "count", "window_start"
    `);

    const row = result.rows[0];
    if (!row) {
      return checkMemoryBucket(bucketKey, config.windowSeconds, config.maxRequests);
    }

    const windowStartMs = new Date(row.window_start).getTime();
    const resetAt = new Date(windowStartMs + config.windowSeconds * 1000);
    const allowed = row.count <= config.maxRequests;

    return {
      allowed,
      remaining: Math.max(0, config.maxRequests - row.count),
      resetAt,
      backend: 'postgres',
    };
  } catch (error) {
    console.error('Distributed rate limit check failed; falling back to memory:', error);
    return checkMemoryBucket(bucketKey, config.windowSeconds, config.maxRequests);
  }
}

export function resetMemoryRateLimits(): void {
  memoryBuckets.clear();
}

export const AGENT_CHAT_RATE_LIMIT: DistributedRateLimitConfig = {
  namespace: 'agent_chat',
  windowSeconds: 10 * 60,
  maxRequests: 25,
};

export const ADMIN_LOGIN_RATE_LIMIT: DistributedRateLimitConfig = {
  namespace: 'admin_login',
  windowSeconds: 15 * 60,
  maxRequests: 8,
};
