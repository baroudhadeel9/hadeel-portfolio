import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { BOT_SYSTEM_PROMPT } from '@/lib/botPrompt';
import { createRateLimiter } from '@/lib/rate-limit';

const chatRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 25,
});

const ChatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'bot']),
        text: z.string().min(1).max(1500),
      })
    )
    .min(1)
    .max(12),
});

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

async function callGroq(model: string, apiKey: string, messages: unknown[]) {
  return fetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: BOT_SYSTEM_PROMPT }, ...messages],
      temperature: 0.6,
      max_completion_tokens: 1200,
      reasoning_effort: 'low',
    }),
    signal: AbortSignal.timeout(20000),
  });
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ success: false, error: 'not_configured' }, { status: 503 });
  }

  const forwardedFor = req.headers.get('x-forwarded-for');
  const ip = forwardedFor ? forwardedFor.split(',')[0]?.trim() || 'unknown' : 'local';
  if (!chatRateLimiter.check(ip)) {
    return NextResponse.json({ success: false, error: 'rate_limited' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'invalid_json' }, { status: 400 });
  }
  const parsed = ChatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'invalid_body' }, { status: 400 });
  }

  // The model needs the conversation to start with a user turn and end with one.
  const history = parsed.data.messages;
  const firstUser = history.findIndex((m) => m.role === 'user');
  const trimmed = firstUser === -1 ? [] : history.slice(firstUser);
  if (trimmed.length === 0 || trimmed[trimmed.length - 1]?.role !== 'user') {
    return NextResponse.json({ success: false, error: 'invalid_body' }, { status: 400 });
  }
  const messages = trimmed.map((m) => ({
    role: m.role === 'user' ? 'user' : 'assistant',
    content: m.text,
  }));

  const primary = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
  const models = [primary, 'openai/gpt-oss-20b'].filter((m, i, arr) => arr.indexOf(m) === i);

  try {
    for (const model of models) {
      const res = await callGroq(model, apiKey, messages);
      if (!res.ok) {
        console.error(`Groq ${model} responded ${res.status}`);
        if ([400, 404, 429, 500, 503].includes(res.status)) continue;
        break;
      }
      const data = (await res.json()) as {
        choices?: { message?: { content?: string | null } }[];
      };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (text) {
        return NextResponse.json({ success: true, text });
      }
    }
  } catch (error) {
    console.error('Chat route error:', error);
  }
  return NextResponse.json({ success: false, error: 'upstream_failed' }, { status: 502 });
}
