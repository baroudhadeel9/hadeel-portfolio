import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { BOT_SYSTEM_PROMPT } from '@/lib/botPrompt';
import {
  BotActionIdSchema,
  BotFollowUpSchema,
  type BotActionId,
  type BotFollowUp,
} from '@/lib/botActions';
import { createRateLimiter } from '@/lib/rate-limit';

const chatRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 25,
});

const ChatSchema = z.object({
  lang: z.enum(['ar', 'en']).optional(),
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

const StructuredReplySchema = z.object({
  reply: z.string().min(1).max(2000),
  actions: z.array(z.string()).max(4).optional(),
  followUps: z.array(BotFollowUpSchema).max(3).optional(),
});

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

function parseStructuredReply(raw: string): {
  text: string;
  actionIds: BotActionId[];
  followUps: BotFollowUp[];
} {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  try {
    const json: unknown = JSON.parse(cleaned);
    const parsed = StructuredReplySchema.safeParse(json);
    if (parsed.success) {
      const validActions: BotActionId[] = [];
      for (const id of parsed.data.actions ?? []) {
        const checked = BotActionIdSchema.safeParse(id);
        if (checked.success && !validActions.includes(checked.data)) {
          validActions.push(checked.data);
        }
      }
      return {
        text: parsed.data.reply.trim(),
        actionIds: validActions.slice(0, 3),
        followUps: (parsed.data.followUps ?? []).slice(0, 3),
      };
    }
  } catch {
    // Gracefully accept plain text if the upstream model omits JSON framing
  }
  return { text: raw.trim(), actionIds: [], followUps: [] };
}

async function callGroq(model: string, apiKey: string, messages: unknown[], jsonMode: boolean) {
  return fetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.5,
      max_completion_tokens: 1200,
      reasoning_effort: 'low',
      ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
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

  const history = parsed.data.messages;
  const firstUser = history.findIndex(m => m.role === 'user');
  const trimmed = firstUser === -1 ? [] : history.slice(firstUser);
  if (trimmed.length === 0 || trimmed[trimmed.length - 1]?.role !== 'user') {
    return NextResponse.json({ success: false, error: 'invalid_body' }, { status: 400 });
  }

  const uiHint = parsed.data.lang
    ? `\n\nCURRENT UI LANGUAGE: ${parsed.data.lang === 'ar' ? 'Arabic (RTL)' : 'English (LTR)'}. Still reply in the language of the visitor's last message.`
    : '';

  const messages = [
    { role: 'system', content: `${BOT_SYSTEM_PROMPT}${uiHint}` },
    ...trimmed.map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text,
    })),
  ];

  const primary = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
  const models = [primary, 'openai/gpt-oss-20b'].filter((m, i, arr) => arr.indexOf(m) === i);

  try {
    for (const model of models) {
      let res = await callGroq(model, apiKey, messages, true);
      if (res.status === 400) {
        // Retry once without strict json_object if a model rejects the parameter
        res = await callGroq(model, apiKey, messages, false);
      }
      if (!res.ok) {
        console.error(`Groq ${model} responded ${res.status}`);
        if ([400, 404, 429, 500, 503].includes(res.status)) continue;
        break;
      }
      const data = (await res.json()) as {
        choices?: { message?: { content?: string | null } }[];
      };
      const rawContent = data.choices?.[0]?.message?.content?.trim();
      if (rawContent) {
        const structured = parseStructuredReply(rawContent);
        if (structured.text) {
          return NextResponse.json({
            success: true,
            mode: 'groq',
            model,
            ...structured,
          });
        }
      }
    }
  } catch (error) {
    console.error('Chat route error:', error);
  }
  return NextResponse.json({ success: false, error: 'upstream_failed' }, { status: 502 });
}
