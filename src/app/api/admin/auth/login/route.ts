import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AgentError, toSafeErrorResponse } from '@/core/ai/errors';
import { writeAdminAuditLog } from '@/core/security/admin-guard';
import {
  ADMIN_SESSION_COOKIE_NAME,
  createAdminSessionToken,
  createVisitorHash,
  getAdminCookieOptions,
  verifyAdminCredentials,
  verifySameOrigin,
} from '@/core/security/auth';
import { ADMIN_LOGIN_RATE_LIMIT, checkDistributedRateLimit } from '@/core/security/rate-limiter';

const LoginSchema = z.object({
  email: z.string().email().max(180),
  password: z.string().min(1).max(200),
});

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req.url, req.headers.get('origin'))) {
      throw new AgentError('FORBIDDEN', 'Cross-origin login request rejected.');
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    const limit = await checkDistributedRateLimit(
      createVisitorHash(`${ip}|admin_login`),
      ADMIN_LOGIN_RATE_LIMIT
    );
    if (!limit.allowed) {
      throw new AgentError('RATE_LIMITED', 'Too many login attempts. Please wait 15 minutes.');
    }

    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      throw new AgentError('VALIDATION_ERROR', 'Invalid JSON body.');
    }

    const parsed = LoginSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AgentError('VALIDATION_ERROR', 'Valid email and password are required.');
    }

    const ok = verifyAdminCredentials(parsed.data.email, parsed.data.password);
    if (!ok) {
      throw new AgentError('UNAUTHORIZED', 'Invalid email or password.');
    }

    const email = parsed.data.email.trim().toLowerCase();
    const token = createAdminSessionToken(email);
    await writeAdminAuditLog({ actor: email, action: 'admin.login' });

    const res = NextResponse.json({ success: true, email });
    res.cookies.set(ADMIN_SESSION_COOKIE_NAME, token, getAdminCookieOptions());
    return res;
  } catch (error) {
    const { status, body } = toSafeErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
