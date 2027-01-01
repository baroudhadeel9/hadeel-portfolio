'use client';

import { useEffect, useRef, useState } from 'react';
import type { BotActionId, BotFollowUp } from '@/lib/botActions';
import type { ProfileData } from '@/types';
import { generateAIResponse } from './botKnowledge';
import type { ChatMessage } from './ChatMessageBubble';

const SESSION_KEY = 'hadeel_ai_chat_v2';
export const MAX_BOT_INPUT_CHARS = 1200;

function formatNowTime(isAr: boolean): string {
  return new Date().toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function loadSessionMessages(): ChatMessage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed.slice(-24) as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

interface UseBotConversationOptions {
  lang: 'ar' | 'en';
  profile: ProfileData;
}

/**
 * Encapsulates floating bot conversation history, `/api/chat` dispatch with local KB fallback,
 * smooth streaming reveal (respecting reduced motion), and `sessionStorage` persistence.
 */
export function useBotConversation({ lang, profile }: UseBotConversationOptions) {
  const isAr = lang === 'ar';
  const [messages, setMessages] = useState<ChatMessage[]>(loadSessionMessages);
  const [isTyping, setIsTyping] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState('');
  const [engineMode, setEngineMode] = useState<'gemini' | 'groq' | 'local' | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const streamTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const counterRef = useRef(messages.length);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // Storage may be restricted
    }
  }, [messages]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    };
  }, []);

  const revealReplySmoothly = (msg: ChatMessage) => {
    if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced || msg.text.length < 30) {
      setStreamingId(null);
      setStreamingText('');
      return;
    }

    let cursor = 0;
    const step = Math.max(4, Math.ceil(msg.text.length / 42));
    setStreamingId(msg.id);
    setStreamingText(msg.text.slice(0, step));

    streamTimerRef.current = setInterval(() => {
      cursor += step;
      if (cursor >= msg.text.length) {
        if (streamTimerRef.current) clearInterval(streamTimerRef.current);
        streamTimerRef.current = null;
        setStreamingId(null);
        setStreamingText('');
      } else {
        setStreamingText(msg.text.slice(0, cursor));
      }
    }, 18);
  };

  const sendMessage = async (userText: string): Promise<boolean> => {
    const trimmed = userText.trim().slice(0, MAX_BOT_INPUT_CHARS);
    if (!trimmed || isTyping) return false;

    abortControllerRef.current?.abort();
    if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    setStreamingId(null);
    setStreamingText('');

    const controller = new AbortController();
    abortControllerRef.current = controller;

    counterRef.current += 1;
    const userMessage: ChatMessage = {
      id: `msg_user_${counterRef.current}`,
      sender: 'user',
      text: trimmed,
      timestamp: formatNowTime(isAr),
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setIsTyping(true);

    let botReply: ChatMessage | null = null;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          messages: nextHistory.slice(-12).map(m => ({
            role: m.sender,
            text: m.text.slice(0, 1500),
          })),
        }),
        signal: controller.signal,
      });

      if (res.ok) {
        const data = (await res.json()) as {
          success?: boolean;
          mode?: 'gemini' | 'groq' | 'guard';
          model?: string;
          text?: string;
          actionIds?: BotActionId[];
          followUps?: BotFollowUp[];
        };
        if (data.success && data.text) {
          counterRef.current += 1;
          const isGemini = data.mode === 'gemini';
          const nextEngine = isGemini ? 'gemini' : data.mode === 'groq' ? 'groq' : 'local';
          setEngineMode(nextEngine);
          botReply = {
            id: `msg_bot_${counterRef.current}`,
            sender: 'bot',
            text: data.text,
            actionIds: data.actionIds,
            followUps: data.followUps,
            traceSteps:
              data.mode === 'guard'
                ? isAr
                  ? ['تفعيل حماية المحتوى والنطاق']
                  : ['Applied safety & scope guard']
                : isGemini
                  ? isAr
                    ? ['استدعاء نموذج Gemini الحي', 'تصفية الإجراءات المسموحة عبر Zod']
                    : ['Called live Gemini model', 'Validated allowed actions via Zod']
                  : isAr
                    ? ['استدعاء نموذج Groq عبر /api/chat', 'تصفية الإجراءات المسموحة عبر Zod']
                    : ['Called Groq model via /api/chat', 'Validated allowed actions via Zod'],
            timestamp: formatNowTime(isAr),
            engine: nextEngine,
          };
        }
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return false;
      }
    }

    if (controller.signal.aborted) return false;

    if (!botReply) {
      counterRef.current += 1;
      setEngineMode('local');
      const fallback = generateAIResponse(trimmed, isAr, profile);
      botReply = {
        id: `msg_bot_${counterRef.current}`,
        sender: 'bot',
        text: fallback.text,
        actionIds: fallback.actionIds,
        followUps: fallback.followUps,
        traceSteps: fallback.traceSteps,
        timestamp: formatNowTime(isAr),
        engine: 'local',
      };
    }

    setMessages(prev => [...prev, botReply]);
    setIsTyping(false);
    revealReplySmoothly(botReply);
    return true;
  };

  const reset = () => {
    abortControllerRef.current?.abort();
    if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    setMessages([]);
    setIsTyping(false);
    setStreamingId(null);
    setStreamingText('');
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return {
    messages,
    isTyping,
    streamingId,
    streamingText,
    engineMode,
    sendMessage,
    reset,
  };
}
