import { NextRequest, NextResponse } from 'next/server';
import { getAgentCapabilities } from '@/core/env';
import { ADMIN_SESSION_COOKIE_NAME, verifyAdminSessionToken } from '@/core/security/auth';
import { getServerEnv } from '@/core/env';

export async function GET(req: NextRequest) {
  const capabilities = getAgentCapabilities();
  const env = getServerEnv();
  const token = req.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;

  const session =
    capabilities.adminAuthConfigured && env.ADMIN_EMAIL && env.ADMIN_SESSION_SECRET
      ? verifyAdminSessionToken(token, {
          secret: env.ADMIN_SESSION_SECRET,
          expectedEmail: env.ADMIN_EMAIL,
        })
      : null;

  return NextResponse.json({
    authenticated: Boolean(session),
    email: session?.email ?? null,
    capabilities,
  });
}
