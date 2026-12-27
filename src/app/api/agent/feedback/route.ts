import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { submitMessageFeedback } from '@/core/ai/telemetry';
import { createVisitorHash, verifySameOrigin } from '@/core/security/auth';
import { checkDistributedRateLimit } from '@/core/security/rate-limiter';

const FeedbackSchema = z.object({
  messageId: z.string().uuid(),
  rating: z.enum(['up', 'down']),
});

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req.url, req.headers.get('origin'))) {
    return NextResponse.json(
      { success: false, error: 'Cross-origin request rejected.' },
      { status: 403 }
    );
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const visitorHash = createVisitorHash(`${ip}|feedback`);
  const limit = await checkDistributedRateLimit(visitorHash, {
    namespace: 'agent_feedback',
    windowSeconds: 600,
    maxRequests: 40,
  });
  if (!limit.allowed) {
    return NextResponse.json({ success: false, error: 'Rate limit exceeded.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = FeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: 'Invalid feedback payload.' },
      { status: 400 }
    );
  }

  const saved = await submitMessageFeedback(parsed.data.messageId, parsed.data.rating);
  return NextResponse.json({ success: true, persisted: saved });
}
