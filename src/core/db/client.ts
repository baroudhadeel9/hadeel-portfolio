import 'server-only';
import { Pool } from 'pg';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { AgentError } from '../ai/errors';
import { getServerEnv } from '../env';
import * as schema from './schema';

export type PortfolioDatabase = NodePgDatabase<typeof schema>;

interface GlobalDbState {
  __hadeelPgPool?: Pool;
  __hadeelDrizzle?: PortfolioDatabase;
}

const globalForDb = globalThis as typeof globalThis & GlobalDbState;

/**
 * Returns whether PostgreSQL is configured via `DATABASE_URL`.
 */
export function isDatabaseConfigured(): boolean {
  return Boolean(getServerEnv().DATABASE_URL);
}

/**
 * Returns a lazy singleton Drizzle ORM client backed by a bounded `pg` Pool.
 * Works cleanly with Supabase, Neon, Vercel Postgres, and self-hosted PostgreSQL.
 */
export function getDb(): PortfolioDatabase {
  const databaseUrl = getServerEnv().DATABASE_URL;
  if (!databaseUrl) {
    throw new AgentError(
      'NOT_CONFIGURED',
      'Database connection is not configured. Set DATABASE_URL in server environment variables.'
    );
  }

  if (!globalForDb.__hadeelDrizzle) {
    const pool =
      globalForDb.__hadeelPgPool ??
      new Pool({
        connectionString: databaseUrl,
        max: 5,
        idleTimeoutMillis: 30_000,
        connectionTimeoutMillis: 8_000,
      });

    globalForDb.__hadeelPgPool = pool;
    globalForDb.__hadeelDrizzle = drizzle(pool, { schema });
  }

  return globalForDb.__hadeelDrizzle;
}

/**
 * Checks live PostgreSQL connectivity and pgvector extension presence.
 */
export async function checkDatabaseHealth(): Promise<{
  ok: boolean;
  pgvectorEnabled: boolean;
  error?: string;
}> {
  if (!isDatabaseConfigured()) {
    return { ok: false, pgvectorEnabled: false, error: 'DATABASE_URL not configured' };
  }

  try {
    const pool =
      globalForDb.__hadeelPgPool ??
      new Pool({ connectionString: getServerEnv().DATABASE_URL, max: 1 });
    if (!globalForDb.__hadeelPgPool) {
      globalForDb.__hadeelPgPool = pool;
      globalForDb.__hadeelDrizzle = drizzle(pool, { schema });
    }
    const result = await pool.query<{ exists: boolean }>(
      `SELECT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') AS "exists"`
    );
    return {
      ok: true,
      pgvectorEnabled: Boolean(result.rows[0]?.exists),
    };
  } catch (error) {
    console.error('Database health check failed:', error);
    return { ok: false, pgvectorEnabled: false, error: 'Connection failed' };
  }
}
