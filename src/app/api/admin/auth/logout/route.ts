import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE_NAME,
  getAdminCookieOptions,
  verifySameOrigin,
} from '@/core/security/auth';

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req.url, req.headers.get('origin'))) {
    return NextResponse.json(
      { success: false, error: 'Cross-origin request rejected.' },
      { status: 403 }
    );
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_SESSION_COOKIE_NAME, '', {
    ...getAdminCookieOptions(),
    maxAge: 0,
  });
  return res;
}
