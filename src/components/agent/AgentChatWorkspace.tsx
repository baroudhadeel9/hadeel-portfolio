'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { useLocale } from '@/components/providers/LocaleProvider';
import { generateAIResponse } from '@/components/bot/botKnowledge';
import { getWhatsAppUrl } from '@/lib/site';
import type { ProfileData } from '@/types';
import { AgentEmptyState } from './AgentEmptyState';
import { AgentMessageItem, type RenderableMessage } from './AgentMessageItem';
import { AgentChatHeader } from './AgentChatHeader';
import { AgentChatComposer } from './AgentChatComposer';
import {
  readStoredSessionId,
  setStoredAgentTheme,
  useAgentTheme,
  writeStoredSessionId,
} from './useAgentTheme';

interface AgentChatWorkspaceProps {
  profile: ProfileData;
}

/**
 * Full-screen AI Portfolio Agent workspace powered by AI SDK v7 `useChat` + `DefaultChatTransport`.
 * Gracefully switches to verified local knowledge replies if live AI keys are not yet configured.
 */
export const AgentChatWorkspace: React.FC<AgentChatWorkspaceProps> = ({ profile }) => {
  const { lang, isAr, dict, toggleLanguage } = useLocale();
  const labels = dict.agent;
  const theme = useAgentTheme();

  const [input, setInput] = useState('');
  const [fallbackMode, setFallbackMode] = useState(false);
  const [localMessages, setLocalMessages] = useState<RenderableMessage[]>([]);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/agent/chat',
        body: () => {
          const sid = readStoredSessionId();
          return {
            lang,
            ...(sid ? { sessionId: sid } : {}),
          };
        },
        fetch: async (inputUrl, init) => {
          const response = await fetch(inputUrl, init);
          const sid = response.headers.get('X-Agent-Session-Id');
          if (sid) writeStoredSessionId(sid);
          return response;
        },
      }),
    [lang]
  );

  const { messages, sendMessage, regenerate, stop, status, error, setMessages, clearError } =
    useChat<UIMessage>({
      transport,
      onError: err => {
        const msg = err.message || '';
        if (
          msg.includes('NOT_CONFIGURED') ||
          msg.includes('503') ||
          msg.includes('No AI provider')
        ) {
          setFallbackMode(true);
          clearError();
          setMessages(current => {
            const lastUser = [...current].reverse().find(m => m.role === 'user');
            const queryText =
              lastUser?.parts
                ?.filter(p => p.type === 'text' && 'text' in p)
                .map(p => String((p as { text?: string }).text ?? ''))
                .join(' ')
                .trim() ?? '';

            if (queryText) {
              const reply = generateAIResponse(queryText, isAr, profile);
              setLocalMessages(prev => {
                const key = `local-for-${lastUser?.id ?? 'first'}`;
                if (prev.some(m => m.id === key)) return prev;
                return [
                  ...prev,
                  {
                    id: `local-user-${lastUser?.id ?? 'first'}`,
                    role: 'user',
                    parts: [{ type: 'text', text: queryText }],
                  },
                  {
                    id: key,
                    role: 'assistant',
                    parts: [{ type: 'text', text: reply.text }],
                  },
                ];
              });
            }
            return current;
          });
        }
      },
    });

  const isStreaming = status === 'streaming' || status === 'submitted';

  const activeMessages: RenderableMessage[] = useMemo(() => {
    if (fallbackMode && localMessages.length > 0) {
      return localMessages;
    }
    return messages.map(m => ({
      id: m.id,
      role: m.role,
      parts: m.parts as RenderableMessage['parts'],
    }));
  }, [fallbackMode, localMessages, messages]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeMessages.length, status]);

  const submitText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isStreaming) return;
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    if (fallbackMode) {
      const reply = generateAIResponse(trimmed, isAr, profile);
      setLocalMessages(prev => [
        ...prev,
        { id: `local-u-${Date.now()}`, role: 'user', parts: [{ type: 'text', text: trimmed }] },
        {
          id: `local-b-${Date.now()}`,
          role: 'assistant',
          parts: [{ type: 'text', text: reply.text }],
        },
      ]);
      return;
    }

    await sendMessage({ text: trimmed });
  };

  const handleReset = () => {
    stop();
    clearError();
    writeStoredSessionId(undefined);
    setMessages([]);
    setLocalMessages([]);
    setFallbackMode(false);
    setInput('');
  };

  const handleFeedback = async (messageId: string, rating: 'up' | 'down') => {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(messageId)) return;
    try {
      await fetch('/api/agent/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId, rating }),
      });
    } catch {
      // Telemetry feedback is best-effort
    }
  };

  const lastAssistantId = [...activeMessages].reverse().find(m => m.role === 'assistant')?.id;
  const whatsappUrl = getWhatsAppUrl(profile.contact.phoneIntl);

  return (
    <div
      data-agent-theme={theme}
      dir={isAr ? 'rtl' : 'ltr'}
      className="flex min-h-dvh flex-col bg-[var(--agent-canvas)] text-[var(--agent-ink)] transition-colors duration-200"
    >
      <AgentChatHeader
        isAr={isAr}
        theme={theme}
        hasMessages={activeMessages.length > 0}
        langSwitchLabel={dict.nav.langSwitch}
        labels={labels}
        onReset={handleReset}
        onToggleLanguage={toggleLanguage}
        onToggleTheme={() => setStoredAgentTheme(theme === 'light' ? 'dark' : 'light')}
      />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 sm:px-6 py-6">
        {fallbackMode && (
          <div
            role="status"
            className="mb-4 flex items-center gap-2.5 rounded-xl border border-[var(--agent-border-strong)] bg-[var(--agent-surface)] px-4 py-2.5 text-xs text-[var(--agent-ink-secondary)]"
          >
            <AlertTriangle
              className="w-4 h-4 text-[var(--agent-accent)] shrink-0"
              aria-hidden="true"
            />
            <span>{labels.fallbackNotice}</span>
          </div>
        )}

        {activeMessages.length === 0 ? (
          <AgentEmptyState labels={labels} onPickPrompt={submitText} />
        ) : (
          <div className="space-y-6 pb-8">
            {activeMessages.map(message => (
              <AgentMessageItem
                key={message.id}
                message={message}
                isAr={isAr}
                isLastAssistant={message.id === lastAssistantId}
                isStreaming={isStreaming}
                labels={labels}
                onRegenerate={
                  !fallbackMode && message.id === lastAssistantId ? () => regenerate() : undefined
                }
                onFeedback={handleFeedback}
              />
            ))}

            {isStreaming && activeMessages[activeMessages.length - 1]?.role === 'user' && (
              <div className="flex items-center gap-2.5 text-xs text-[var(--agent-ink-muted)] ps-11">
                <Loader2
                  className="w-4 h-4 animate-spin text-[var(--agent-accent)]"
                  aria-hidden="true"
                />
                <span>{labels.thinking}</span>
              </div>
            )}

            {error && !fallbackMode && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#b4233c]/30 bg-[var(--agent-surface)] px-4 py-3 text-xs text-[var(--agent-ink)]"
              >
                <span>
                  {error.message?.includes('429') ? labels.rateLimitError : labels.errorGeneric}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      clearError();
                      regenerate();
                    }}
                    className="rounded-lg bg-[var(--agent-accent)] px-3 py-1.5 font-semibold text-white cursor-pointer"
                  >
                    {labels.regenerate}
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-[var(--agent-border-strong)] px-3 py-1.5 font-semibold"
                  >
                    {labels.whatsappCta}
                  </a>
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>
        )}
      </main>

      <AgentChatComposer
        isAr={isAr}
        isStreaming={isStreaming}
        value={input}
        textareaRef={textareaRef}
        labels={labels}
        onChange={setInput}
        onSubmit={() => void submitText(input)}
        onStop={stop}
      />
    </div>
  );
};
