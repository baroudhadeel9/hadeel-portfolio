import { randomUUID } from 'node:crypto';
import { createAgentUIStreamResponse, type UIMessage } from 'ai';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createPortfolioAgent } from '@/core/ai/agent';
import { AgentError, toSafeErrorResponse } from '@/core/ai/errors';
import { detectMessageLanguage, detectVisitorType } from '@/core/ai/prompts';
import {
  ensureChatSession,
  isWithinDailyTokenBudget,
  loadLiveAgentSettings,
} from '@/core/ai/telemetry';
import { retrievePublicKnowledge } from '@/core/rag/retriever';
import { createVisitorHash, verifySameOrigin } from '@/core/security/auth';
import { evaluateUserPrompt, wrapUntrustedKnowledgeContext } from '@/core/security/prompt-guard';
import { AGENT_CHAT_RATE_LIMIT, checkDistributedRateLimit } from '@/core/security/rate-limiter';

const MessagePartSchema = z
  .object({
    type: z.string(),
    text: z.string().optional(),
  })
  .passthrough();

const IncomingMessageSchema = z
  .object({
    id: z.string().min(1).max(120).optional(),
    // Security invariant: never allow clients to spoof `system` role messages
    role: z.enum(['user', 'assistant']),
    parts: z.array(MessagePartSchema).max(40),
  })
  .passthrough();

const AgentChatRequestSchema = z.object({
  messages: z.array(IncomingMessageSchema).min(1).max(20),
  lang: z.enum(['ar', 'en']).optional(),
  sessionId: z.string().uuid().optional(),
});

function extractTextFromMessage(message: z.infer<typeof IncomingMessageSchema>): string {
  return message.parts
    .filter(part => part.type === 'text' && typeof part.text === 'string')
    .map(part => part.text ?? '')
    .join('\n')
    .trim();
}

export async function POST(req: NextRequest) {
  const startedAtMs = Date.now();

  try {
    // 1. CSRF / Same-origin check
    if (!verifySameOrigin(req.url, req.headers.get('origin'))) {
      throw new AgentError('FORBIDDEN', 'Cross-origin request rejected.');
    }

    // 2. Distributed rate limiting (hashed identifier — never stores raw IP)
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    const ua = (req.headers.get('user-agent') ?? '').slice(0, 64);
    const visitorHash = createVisitorHash(`${ip}|${ua}`);
    const limit = await checkDistributedRateLimit(visitorHash, AGENT_CHAT_RATE_LIMIT);
    if (!limit.allowed) {
      throw new AgentError(
        'RATE_LIMITED',
        'Too many messages sent recently. Please wait a few minutes and try again.'
      );
    }

    // 3. Parse & validate payload
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      throw new AgentError('VALIDATION_ERROR', 'Invalid JSON request body.');
    }

    const parsed = AgentChatRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AgentError('VALIDATION_ERROR', 'Invalid chat message payload.');
    }

    // Trim context window to keep latency and token cost bounded
    const trimmedMessages = parsed.data.messages.slice(-12);
    const lastUserMessage = [...trimmedMessages].reverse().find(m => m.role === 'user');
    if (!lastUserMessage) {
      throw new AgentError('VALIDATION_ERROR', 'At least one user message is required.');
    }

    const latestUserRawText = extractTextFromMessage(lastUserMessage);
    if (!latestUserRawText) {
      throw new AgentError('VALIDATION_ERROR', 'User message cannot be empty.');
    }

    // 4. Prompt-injection & secret-exfiltration guard across ALL user messages in window
    const sanitizedTextByIndex = new Map<number, string>();
    for (let idx = 0; idx < trimmedMessages.length; idx += 1) {
      const msg = trimmedMessages[idx];
      if (!msg || msg.role !== 'user') continue;
      const text = extractTextFromMessage(msg);
      if (!text) continue;
      const msgGuard = evaluateUserPrompt(text);
      if (!msgGuard.allowed) {
        throw new AgentError(
          'PROMPT_REJECTED',
          'I can only answer questions about Eng. Hadeel Emad Baroud’s engineering portfolio, projects, skills, and collaboration.'
        );
      }
      sanitizedTextByIndex.set(idx, msgGuard.sanitizedText);
    }

    const lastUserIdx = trimmedMessages.lastIndexOf(lastUserMessage);
    const sanitizedLatestText = sanitizedTextByIndex.get(lastUserIdx) ?? '';
    if (!sanitizedLatestText) {
      throw new AgentError('VALIDATION_ERROR', 'User message cannot be empty.');
    }

    // 5. Live settings Kill-Switch & daily token budget guard
    const settings = await loadLiveAgentSettings();
    if (!settings.enabled) {
      throw new AgentError(
        'AGENT_DISABLED',
        'The AI Portfolio Agent is temporarily paused by the owner. Please use the contact form or WhatsApp.'
      );
    }

    const withinBudget = await isWithinDailyTokenBudget(settings.dailyTokenBudget);
    if (!withinBudget) {
      throw new AgentError(
        'BUDGET_EXCEEDED',
        'Daily AI usage limit has been reached. Please try again tomorrow or contact Eng. Hadeel directly.'
      );
    }

    // 6. Language & visitor-context detection
    const uiLocale = parsed.data.lang ?? 'en';
    const detectedLanguage = detectMessageLanguage(sanitizedLatestText, uiLocale);
    const visitorType = detectVisitorType(sanitizedLatestText);

    // 7. Create/reuse isolated anonymized session + deterministic DB UUID for feedback
    const sessionId = await ensureChatSession({
      sessionId: parsed.data.sessionId,
      visitorHash,
      locale: detectedLanguage,
      visitorType,
    });
    const assistantMessageId = randomUUID();

    // 8. Prefetch top public RAG context once to eliminate an extra LLM round-trip
    const prefetched = await retrievePublicKnowledge({
      query: sanitizedLatestText,
      limit: 4,
    });
    const prefetchedKnowledgeContext =
      prefetched.chunks.length > 0
        ? wrapUntrustedKnowledgeContext(
            prefetched.chunks.map(c => ({
              title: c.title,
              category: c.category,
              content: c.content,
              sourceUrl: c.sourceUrl,
            }))
          )
        : undefined;

    // 9. Build bounded AI SDK v7 ToolLoopAgent with swappable provider adapter
    const { agent, resolvedModel } = createPortfolioAgent({
      settings,
      uiLocale,
      detectedLanguage,
      visitorType,
      prefetchedKnowledgeContext,
      initialCitations: prefetched.citations,
      sessionId,
      assistantMessageId,
      latestUserText: sanitizedLatestText,
      startedAtMs,
    });

    // Replace every user message text with its sanitized variant before passing to the model
    const sanitizedUIMessages: UIMessage[] = trimmedMessages.map((msg, idx) => {
      if (msg.role === 'user') {
        return {
          ...msg,
          id: msg.id ?? `user-${Date.now()}-${idx}`,
          parts: [{ type: 'text', text: sanitizedTextByIndex.get(idx) ?? '' }],
        } as UIMessage;
      }
      return {
        ...msg,
        id: msg.id ?? `msg-${randomUUID()}`,
      } as UIMessage;
    });

    // 10. Stream UI messages directly using AI SDK v7 standard SSE transport
    const headers: Record<string, string> = {
      'X-Agent-Provider': resolvedModel.provider,
      'X-Agent-Model': resolvedModel.modelId,
      'X-Agent-Message-Id': assistantMessageId,
      'X-RateLimit-Remaining': String(limit.remaining),
      'Cache-Control': 'no-store',
    };
    if (sessionId) {
      headers['X-Agent-Session-Id'] = sessionId;
    }

    return await createAgentUIStreamResponse({
      agent,
      uiMessages: sanitizedUIMessages,
      abortSignal: req.signal,
      timeout: 25_000,
      headers,
      onError: error => {
        console.error('Agent stream error:', error);
        return 'Sorry, I ran into a temporary issue while generating that answer. Please try again or reach out via the contact form.';
      },
    });
  } catch (error) {
    if (!(error instanceof AgentError)) {
      console.error('Agent chat route error:', error);
    }
    const { status, body } = toSafeErrorResponse(error);
    return NextResponse.json(body, { status });
  }
}
