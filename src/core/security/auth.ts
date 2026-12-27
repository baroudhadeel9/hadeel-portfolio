import 'server-only';
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { AgentError } from '../ai/errors';
import { getServerEnv } from '../env';

export const ADMIN_SESSION_COOKIE_NAME = 'hb_admin_session';
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

const SCRYPT_KEY_LENGTH = 64;
const SCRYPT_PREFIX = 'scrypt$';

export interface AdminSessionPayload {
  email: string;
  iat: number;
  exp: number;
  jti: string;
}

/**
 * Hashes a plaintext admin password with a random 16-byte salt using Node's `scryptSync`.
 * Output format: `scrypt$<saltHex>$<hashHex>`.
 */
export function hashPassword(password: string): string {
  if (!password || password.length < 10) {
    throw new AgentError('VALIDATION_ERROR', 'Admin password must be at least 10 characters.');
  }
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, SCRYPT_KEY_LENGTH).toString('hex');
  return `${SCRYPT_PREFIX}${salt}$${derived}`;
}

/**
 * Verifies a plaintext password against a stored `scrypt$<salt>$<hash>` string using
 * constant-time comparison to prevent timing side-channels.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash.startsWith(SCRYPT_PREFIX)) {
    return false;
  }
  const parts = storedHash.slice(SCRYPT_PREFIX.length).split('$');
  const salt = parts[0];
  const expectedHex = parts[1];
  if (!salt || !expectedHex || parts.length !== 2) {
    return false;
  }

  try {
    const expected = Buffer.from(expectedHex, 'hex');
    const derived = scryptSync(password, salt, expected.length);
    if (expected.length !== derived.length) {
      return false;
    }
    return timingSafeEqual(expected, derived);
  } catch {
    return false;
  }
}

function getSigningSecret(explicitSecret?: string): string {
  const secret = explicitSecret ?? getServerEnv().ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new AgentError(
      'NOT_CONFIGURED',
      'Admin session secret is not configured (minimum 32 characters required).'
    );
  }
  return secret;
}

function signPayload(encodedPayload: string, secret: string): string {
  return createHmac('sha256', secret).update(encodedPayload).digest('base64url');
}

/**
 * Creates an HMAC-SHA256 signed session token safe to store inside an HttpOnly cookie.
 */
export function createAdminSessionToken(
  email: string,
  options?: { secret?: string; nowMs?: number; ttlSeconds?: number }
): string {
  const secret = getSigningSecret(options?.secret);
  const iat = Math.floor((options?.nowMs ?? Date.now()) / 1000);
  const exp = iat + (options?.ttlSeconds ?? ADMIN_SESSION_TTL_SECONDS);
  const payload: AdminSessionPayload = {
    email: email.trim().toLowerCase(),
    iat,
    exp,
    jti: randomBytes(12).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

/**
 * Verifies an admin session token's signature, structure, expiration, and optional expected email.
 * Returns `null` on any invalid, tampered, or expired token.
 */
export function verifyAdminSessionToken(
  token: string | undefined | null,
  options?: { secret?: string; nowMs?: number; expectedEmail?: string }
): AdminSessionPayload | null {
  if (!token) return null;

  let secret: string;
  try {
    secret = getSigningSecret(options?.secret);
  } catch {
    return null;
  }

  const parts = token.split('.');
  const encodedPayload = parts[0];
  const providedSig = parts[1];
  if (!encodedPayload || !providedSig || parts.length !== 2) {
    return null;
  }

  const expectedSig = signPayload(encodedPayload, secret);
  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    const raw = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as unknown;
    if (typeof raw !== 'object' || raw === null) return null;
    const candidate = raw as Partial<AdminSessionPayload>;
    if (
      typeof candidate.email !== 'string' ||
      typeof candidate.iat !== 'number' ||
      typeof candidate.exp !== 'number' ||
      typeof candidate.jti !== 'string'
    ) {
      return null;
    }

    const nowSec = Math.floor((options?.nowMs ?? Date.now()) / 1000);
    if (candidate.exp <= nowSec || candidate.iat > nowSec + 60) {
      return null;
    }

    if (options?.expectedEmail && candidate.email !== options.expectedEmail.trim().toLowerCase()) {
      return null;
    }

    return candidate as AdminSessionPayload;
  } catch {
    return null;
  }
}

/**
 * Authenticates admin email/password against server env configuration. Fails closed if unset.
 */
export function verifyAdminCredentials(
  email: string,
  password: string,
  source: Record<string, string | undefined> = process.env
): boolean {
  const env = getServerEnv(source);
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD_HASH || !env.ADMIN_SESSION_SECRET) {
    throw new AgentError('NOT_CONFIGURED', 'Admin authentication is not configured on the server.');
  }

  const normalizedInput = Buffer.from(email.trim().toLowerCase(), 'utf8');
  const normalizedTarget = Buffer.from(env.ADMIN_EMAIL.trim().toLowerCase(), 'utf8');
  const emailMatches =
    normalizedInput.length === normalizedTarget.length &&
    timingSafeEqual(normalizedInput, normalizedTarget);
  const passwordMatches = verifyPassword(password, env.ADMIN_PASSWORD_HASH);
  return emailMatches && passwordMatches;
}

/**
 * Verifies a signed cookie string from an incoming request and throws `UNAUTHORIZED` on failure.
 */
export function requireAdminSessionFromToken(
  token: string | undefined | null,
  source: Record<string, string | undefined> = process.env
): AdminSessionPayload {
  const env = getServerEnv(source);
  if (!env.ADMIN_EMAIL || !env.ADMIN_SESSION_SECRET) {
    throw new AgentError('NOT_CONFIGURED', 'Admin authentication is not configured on the server.');
  }

  const session = verifyAdminSessionToken(token, {
    secret: env.ADMIN_SESSION_SECRET,
    expectedEmail: env.ADMIN_EMAIL,
  });

  if (!session) {
    throw new AgentError('UNAUTHORIZED', 'Valid admin session required.');
  }

  return session;
}

/**
 * Standard hardened cookie attributes for admin sessions.
 */
export function getAdminCookieOptions(
  isProduction: boolean = process.env.NODE_ENV === 'production'
) {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  };
}

/**
 * Validates same-origin headers for state-changing requests (basic CSRF defense).
 */
export function verifySameOrigin(requestUrl: string, originHeader: string | null): boolean {
  if (!originHeader) return true; // Non-browser curl/server calls or same-origin GETs
  try {
    return new URL(originHeader).origin === new URL(requestUrl).origin;
  } catch {
    return false;
  }
}

/**
 * Hashes a visitor identifier (e.g., IP + User-Agent prefix) with a server salt so raw IPs
 * are never stored in `chat_sessions`.
 */
export function createVisitorHash(rawIdentifier: string, saltOverride?: string): string {
  const salt = saltOverride ?? getServerEnv().VISITOR_HASH_SALT ?? 'ephemeral-portfolio-salt';
  return createHash('sha256').update(`${salt}:${rawIdentifier}`).digest('hex');
}
