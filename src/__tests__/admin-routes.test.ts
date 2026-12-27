// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET as overviewGet } from '@/app/api/admin/overview/route';
import { PUT as settingsPut } from '@/app/api/admin/settings/route';
import { GET as knowledgeGet } from '@/app/api/admin/knowledge/route';
import { POST as loginPost } from '@/app/api/admin/auth/login/route';
import { hashPassword } from '@/core/security/auth';
import { resetMemoryRateLimits } from '@/core/security/rate-limiter';

const TEST_SECRET = 'abcdef0123456789abcdef0123456789abcdef0123456789';

describe('/api/admin/* fail-closed authorization & CSRF', () => {
  const savedEnv = {
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD_HASH: process.env.ADMIN_PASSWORD_HASH,
    ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
  };

  beforeEach(() => {
    resetMemoryRateLimits();
    process.env.ADMIN_EMAIL = 'owner@example.com';
    process.env.ADMIN_PASSWORD_HASH = hashPassword('SuperStrong!Pass99');
    process.env.ADMIN_SESSION_SECRET = TEST_SECRET;
  });

  afterEach(() => {
    if (savedEnv.ADMIN_EMAIL === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = savedEnv.ADMIN_EMAIL;
    if (savedEnv.ADMIN_PASSWORD_HASH === undefined) delete process.env.ADMIN_PASSWORD_HASH;
    else process.env.ADMIN_PASSWORD_HASH = savedEnv.ADMIN_PASSWORD_HASH;
    if (savedEnv.ADMIN_SESSION_SECRET === undefined) delete process.env.ADMIN_SESSION_SECRET;
    else process.env.ADMIN_SESSION_SECRET = savedEnv.ADMIN_SESSION_SECRET;
  });

  it('rejects unauthenticated requests to overview, knowledge, and settings with 401', async () => {
    const overviewRes = await overviewGet(
      new NextRequest('https://hadeel-portfolio-pied.vercel.app/api/admin/overview')
    );
    expect(overviewRes.status).toBe(401);

    const knowledgeRes = await knowledgeGet(
      new NextRequest('https://hadeel-portfolio-pied.vercel.app/api/admin/knowledge')
    );
    expect(knowledgeRes.status).toBe(401);

    const settingsRes = await settingsPut(
      new NextRequest('https://hadeel-portfolio-pied.vercel.app/api/admin/settings', {
        method: 'PUT',
        headers: {
          Origin: 'https://hadeel-portfolio-pied.vercel.app',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ enabled: false }),
      })
    );
    expect(settingsRes.status).toBe(401);
  });

  it('rejects cross-origin mutating admin requests with 403', async () => {
    const csrfRes = await settingsPut(
      new NextRequest('https://hadeel-portfolio-pied.vercel.app/api/admin/settings', {
        method: 'PUT',
        headers: {
          Origin: 'https://evil.example',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ enabled: false }),
      })
    );
    expect(csrfRes.status).toBe(403);
  });

  it('issues an HttpOnly cookie on valid login and rejects invalid credentials with 401', async () => {
    const badRes = await loginPost(
      new NextRequest('https://hadeel-portfolio-pied.vercel.app/api/admin/auth/login', {
        method: 'POST',
        headers: {
          Origin: 'https://hadeel-portfolio-pied.vercel.app',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: 'owner@example.com', password: 'WrongPassword!' }),
      })
    );
    expect(badRes.status).toBe(401);

    const okRes = await loginPost(
      new NextRequest('https://hadeel-portfolio-pied.vercel.app/api/admin/auth/login', {
        method: 'POST',
        headers: {
          Origin: 'https://hadeel-portfolio-pied.vercel.app',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: 'owner@example.com', password: 'SuperStrong!Pass99' }),
      })
    );
    expect(okRes.status).toBe(200);
    const cookieHeader = okRes.headers.get('set-cookie') ?? '';
    expect(cookieHeader).toContain('hb_admin_session=');
    expect(cookieHeader.toLowerCase()).toContain('httponly');
  });
});
