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

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

async function callGemini(model: string, apiKey: string, contents: unknown[]) {
  return fetch(`${GEMINI_BASE}/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: BOT_SYSTEM_PROMPT }] },
      contents,
      generationConfig: { temperature: 0.6, maxOutputTokens: 1200 },
    }),
    signal: AbortSignal.timeout(20000),
  });
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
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

  // Gemini requires the conversation to start with a user turn and end with one.
  const history = parsed.data.messages;
  const firstUser = history.findIndex((m) => m.role === 'user');
  const trimmed = firstUser === -1 ? [] : history.slice(firstUser);
  if (trimmed.length === 0 || trimmed[trimmed.length - 1]?.role !== 'user') {
    return NextResponse.json({ success: false, error: 'invalid_body' }, { status: 400 });
  }
  const contents = trimmed.map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.text }],
  }));

  const primary = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const models = [primary, 'gemini-3.5-flash-lite'].filter((m, i, a) => a.indexOf(m) === i);

  try {
    for (const model of models) {
      const res = await callGemini(model, apiKey, contents);
      if (!res.ok) {
        console.error(`Gemini ${model} responded ${res.status}`);
        if ([404, 429, 500, 503].includes(res.status)) continue;
        break;
      }
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('')
        .trim();
      if (text) {
        return NextResponse.json({ success: true, text });
      }
    }
  } catch (error) {
    console.error('Chat route error:', error);
  }
  return NextResponse.json({ success: false, error: 'upstream_failed' }, { status: 502 });
}
