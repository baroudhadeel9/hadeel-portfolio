import 'server-only';
import type { NextRequest } from 'next/server';
import { getDb, isDatabaseConfigured } from '../db/client';
import { adminAuditLogs } from '../db/schema';
import { AgentError } from '../ai/errors';
import {
  ADMIN_SESSION_COOKIE_NAME,
  requireAdminSessionFromToken,
  verifySameOrigin,
  type AdminSessionPayload,
} from './auth';

/**
 * Authenticates an incoming admin API request via HttpOnly signed session cookie and optional
 * same-origin CSRF check for mutating methods. Fails closed with `401` / `403` / `503`.
 */
export function requireAdminRequest(
  req: NextRequest,
  options: { requireSameOrigin?: boolean } = {}
): AdminSessionPayload {
  const needsOriginCheck =
    options.requireSameOrigin ?? !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase());

  if (needsOriginCheck && !verifySameOrigin(req.url, req.headers.get('origin'))) {
    throw new AgentError('FORBIDDEN', 'Cross-origin admin request rejected.');
  }

  const token = req.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  return requireAdminSessionFromToken(token);
}

/**
 * Best-effort append-only audit log for admin mutations. Never logs secrets or raw passwords.
 */
export async function writeAdminAuditLog(params: {
  actor: string;
  action: string;
  target?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    const db = getDb();
    await db.insert(adminAuditLogs).values({
      actor: params.actor,
      action: params.action,
      target: params.target ?? null,
      metadata: params.metadata ?? {},
    });
  } catch (error) {
    console.warn('Could not write admin audit log:', error);
  }
}
