import { generateText } from 'ai';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { DEFAULT_CHAT_MODELS } from '@/core/ai/config';
import { getServerEnv } from '@/core/env';
import { evaluateUserPrompt } from '@/core/security/prompt-guard';
import { BOT_SYSTEM_PROMPT } from '@/lib/botPrompt';
import {
  BotActionIdSchema,
  BotFollowUpSchema,
  type BotActionId,
  type BotFollowUp,
} from '@/lib/botActions';
import { createRateLimiter } from '@/lib/rate-limit';
import { createGoogleGenerativeAI } from '@ai-sdk/google';

const chatRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 30,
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
  reply: z.string().min(1).max(2200),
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
  const jsonSlice = cleaned.match(/\{[\s\S]*\}/)?.[0] ?? cleaned;
  try {
    const json: unknown = JSON.parse(jsonSlice);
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
    // Gracefully return clean plain text if upstream omits strict JSON framing
  }
  return { text: raw.trim(), actionIds: [], followUps: [] };
}

async function callGemini(
  apiKey: string,
  modelId: string,
  systemPrompt: string,
  trimmed: { role: 'user' | 'bot'; text: string }[]
) {
  const google = createGoogleGenerativeAI({ apiKey });
  const { text } = await generateText({
    model: google(modelId),
    system: systemPrompt,
    messages: trimmed.map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text,
    })),
    temperature: 0.45,
    maxOutputTokens: 1200,
    abortSignal: AbortSignal.timeout(18_000),
  });
  return text.trim();
}

async function callGroq(
  model: string,
  apiKey: string,
  messages: unknown[],
  opts: { jsonMode: boolean; includeReasoning: boolean }
) {
  return fetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.45,
      max_completion_tokens: 1200,
      ...(opts.includeReasoning ? { reasoning_effort: 'low' } : {}),
      ...(opts.jsonMode ? { response_format: { type: 'json_object' } } : {}),
    }),
    signal: AbortSignal.timeout(18_000),
  });
}

export async function POST(req: NextRequest) {
  const env = getServerEnv();
  const googleKey = env.GOOGLE_GENERATIVE_AI_API_KEY;
  const groqKey = env.GROQ_API_KEY;

  if (!googleKey && !groqKey) {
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

  // Prompt-injection guard across all user messages in window
  const sanitizedHistory = [];
  for (const m of trimmed) {
    if (m.role === 'user') {
      const guard = evaluateUserPrompt(m.text);
      if (!guard.allowed) {
        return NextResponse.json(
          {
            success: true,
            mode: 'guard',
            text:
              parsed.data.lang === 'ar'
                ? 'أستطيع مساعدتك فقط في الأسئلة المتعلقة بملف المهندسة هديل ومشاريعها وخبراتها وتخطيط المشاريع.'
                : 'I can only help with questions about Eng. Hadeel’s portfolio, projects, skills, and project scoping.',
            actionIds: ['navigate_projects', 'navigate_contact'],
            followUps: [],
          },
          { status: 200 }
        );
      }
      sanitizedHistory.push({ role: m.role, text: guard.sanitizedText });
    } else {
      sanitizedHistory.push(m);
    }
  }

  const uiHint = parsed.data.lang
    ? `\n\nCURRENT UI LANGUAGE: ${parsed.data.lang === 'ar' ? 'Arabic (RTL)' : 'English (LTR)'}. Still reply in the language/dialect of the visitor's last message.`
    : '';
  const systemPrompt = `${BOT_SYSTEM_PROMPT}${uiHint}`;

  // 1. Primary: Google Gemini (crisp Arabic dialects + fast JSON output)
  if (googleKey) {
    const geminiModel = env.AI_CHAT_MODEL ?? DEFAULT_CHAT_MODELS.google;
    try {
      const rawContent = await callGemini(googleKey, geminiModel, systemPrompt, sanitizedHistory);
      if (rawContent) {
        const structured = parseStructuredReply(rawContent);
        if (structured.text) {
          return NextResponse.json({
            success: true,
            mode: 'gemini',
            model: geminiModel,
            ...structured,
          });
        }
      }
    } catch (error) {
      console.warn(`Gemini ${geminiModel} failed in /api/chat; trying Groq fallback:`, error);
    }
  }

  // 2. Fallback / Secondary: Groq multi-model failover
  if (groqKey) {
    const messages = [
      { role: 'system', content: systemPrompt },
      ...sanitizedHistory.map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.text,
      })),
    ];

    const primary = env.GROQ_MODEL || 'openai/gpt-oss-120b';
    const models = [primary, 'llama-3.3-70b-versatile', 'openai/gpt-oss-20b'].filter(
      (m, i, arr) => arr.indexOf(m) === i
    );

    try {
      for (const model of models) {
        let res = await callGroq(model, groqKey, messages, {
          jsonMode: true,
          includeReasoning: model.startsWith('openai/gpt-oss'),
        });
        if (res.status === 400) {
          res = await callGroq(model, groqKey, messages, {
            jsonMode: false,
            includeReasoning: false,
          });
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
      console.error('Groq fallback error in /api/chat:', error);
    }
  }

  return NextResponse.json({ success: false, error: 'upstream_failed' }, { status: 502 });
}
