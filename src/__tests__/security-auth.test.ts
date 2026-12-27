// @vitest-environment node
import { describe, it, expect, beforeEach } from 'vitest';
import {
  createAdminSessionToken,
  createVisitorHash,
  hashPassword,
  requireAdminSessionFromToken,
  verifyAdminCredentials,
  verifyAdminSessionToken,
  verifyPassword,
  verifySameOrigin,
} from '@/core/security/auth';
import { checkDistributedRateLimit, resetMemoryRateLimits } from '@/core/security/rate-limiter';
import { AgentError } from '@/core/ai/errors';

const TEST_SECRET = '0123456789abcdef0123456789abcdef0123456789abcdef';

describe('Admin authentication & session security', () => {
  beforeEach(() => {
    resetMemoryRateLimits();
  });

  it('hashes and verifies passwords with per-user salt via scrypt', () => {
    const hash1 = hashPassword('Str0ng!PortfolioPass');
    const hash2 = hashPassword('Str0ng!PortfolioPass');
    expect(hash1).toMatch(/^scrypt\$[a-f0-9]+\$[a-f0-9]+$/);
    expect(hash1).not.toBe(hash2);
    expect(verifyPassword('Str0ng!PortfolioPass', hash1)).toBe(true);
    expect(verifyPassword('WrongPassword123', hash1)).toBe(false);
    expect(verifyPassword('Str0ng!PortfolioPass', 'invalid-hash')).toBe(false);
  });

  it('rejects weak passwords under 10 chars', () => {
    expect(() => hashPassword('short')).toThrowError(AgentError);
  });

  it('issues, verifies, rejects tampered, and expires signed session tokens', () => {
    const nowMs = Date.UTC(2026, 11, 27, 12, 0, 0);
    const token = createAdminSessionToken('Hadeel@Example.com', {
      secret: TEST_SECRET,
      nowMs,
      ttlSeconds: 3600,
    });

    const verified = verifyAdminSessionToken(token, {
      secret: TEST_SECRET,
      nowMs: nowMs + 10_000,
      expectedEmail: 'hadeel@example.com',
    });
    expect(verified?.email).toBe('hadeel@example.com');

    // Wrong email
    expect(
      verifyAdminSessionToken(token, {
        secret: TEST_SECRET,
        nowMs: nowMs + 10_000,
        expectedEmail: 'attacker@example.com',
      })
    ).toBeNull();

    // Tampered payload
    const [, sig] = token.split('.');
    const fakePayload = Buffer.from(
      JSON.stringify({
        email: 'evil@example.com',
        iat: nowMs / 1000,
        exp: nowMs / 1000 + 3600,
        jti: '1',
      })
    ).toString('base64url');
    expect(
      verifyAdminSessionToken(`${fakePayload}.${sig}`, { secret: TEST_SECRET, nowMs })
    ).toBeNull();

    // Wrong secret
    expect(verifyAdminSessionToken(token, { secret: `${TEST_SECRET}x`, nowMs })).toBeNull();

    // Expired
    expect(
      verifyAdminSessionToken(token, {
        secret: TEST_SECRET,
        nowMs: nowMs + 3601 * 1000,
      })
    ).toBeNull();
  });

  it('fails closed when admin env vars are unconfigured', () => {
    expect(() => verifyAdminCredentials('a@b.com', 'password123', {})).toThrowError(AgentError);
    expect(() => requireAdminSessionFromToken('any-token', {})).toThrowError(AgentError);
  });

  it('verifies valid credentials and enforces session tokens against env config', () => {
    const passwordHash = hashPassword('MySuperSecurePass!99');
    const env: Record<string, string | undefined> = {
      ADMIN_EMAIL: 'hadeel@example.com',
      ADMIN_PASSWORD_HASH: passwordHash,
      ADMIN_SESSION_SECRET: TEST_SECRET,
    };

    expect(verifyAdminCredentials('hadeel@example.com', 'MySuperSecurePass!99', env)).toBe(true);
    expect(verifyAdminCredentials('hadeel@example.com', 'wrong', env)).toBe(false);
    expect(verifyAdminCredentials('other@example.com', 'MySuperSecurePass!99', env)).toBe(false);

    const token = createAdminSessionToken('hadeel@example.com', { secret: TEST_SECRET });
    expect(requireAdminSessionFromToken(token, env).email).toBe('hadeel@example.com');
    expect(() => requireAdminSessionFromToken(null, env)).toThrowError(AgentError);
  });

  it('validates same-origin headers and hashes visitor identifiers without raw output', () => {
    expect(verifySameOrigin('https://hadeel.dev/api/admin', 'https://hadeel.dev')).toBe(true);
    expect(verifySameOrigin('https://hadeel.dev/api/admin', 'https://evil.example')).toBe(false);
    expect(verifySameOrigin('https://hadeel.dev/api/admin', 'not-a-url')).toBe(false);

    const hash = createVisitorHash('203.0.113.10|Mozilla', 'custom-test-salt-123456');
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hash).not.toContain('203.0.113.10');
  });

  it('enforces memory fallback rate limiting cleanly when DB is unconfigured', async () => {
    const cfg = { namespace: 'test_ns', windowSeconds: 60, maxRequests: 2 };
    const first = await checkDistributedRateLimit('visitor-1', cfg);
    const second = await checkDistributedRateLimit('visitor-1', cfg);
    const third = await checkDistributedRateLimit('visitor-1', cfg);
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);
    expect(second.allowed).toBe(true);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
    expect(third.backend).toBe('memory');
  });
});
