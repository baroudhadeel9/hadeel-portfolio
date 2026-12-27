'use client';

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  Moon,
  Plus,
  Send,
  Square,
  Sun,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { useLocale } from '@/components/providers/LocaleProvider';
import { BrandMonogram } from '@/components/common/BrandMonogram';
import { generateAIResponse } from '@/components/bot/botKnowledge';
import { getWhatsAppUrl } from '@/lib/site';
import type { ProfileData } from '@/types';
import { AgentEmptyState } from './AgentEmptyState';
import { AgentMessageItem, type RenderableMessage } from './AgentMessageItem';

interface AgentChatWorkspaceProps {
  profile: ProfileData;
}

const THEME_STORAGE_KEY = 'hb_agent_theme';
const SESSION_STORAGE_KEY = 'hb_agent_session_id';

const themeListeners = new Set<() => void>();
let fallbackThemeMemory: 'light' | 'dark' = 'light';

function subscribeAgentTheme(listener: () => void): () => void {
  themeListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) listener();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage);
  }
  return () => {
    themeListeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage);
    }
  };
}

function getAgentThemeSnapshot(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return fallbackThemeMemory;
  }
}

function getAgentThemeServerSnapshot(): 'light' | 'dark' {
  return 'light';
}

function setStoredAgentTheme(next: 'light' | 'dark'): void {
  fallbackThemeMemory = next;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage access errors
  }
  themeListeners.forEach(fn => fn());
}

function readStoredSessionId(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    return window.sessionStorage.getItem(SESSION_STORAGE_KEY) || undefined;
  } catch {
    return undefined;
  }
}

function writeStoredSessionId(id: string | undefined): void {
  if (typeof window === 'undefined') return;
  try {
    if (id) {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, id);
    } else {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Full-screen AI Portfolio Agent workspace powered by AI SDK v7 `useChat` + `DefaultChatTransport`.
 * Gracefully switches to verified local knowledge replies if live AI keys are not yet configured.
 */
export const AgentChatWorkspace: React.FC<AgentChatWorkspaceProps> = ({ profile }) => {
  const { lang, isAr, dict, toggleLanguage } = useLocale();
  const labels = dict.agent;

  const theme = useSyncExternalStore(
    subscribeAgentTheme,
    getAgentThemeSnapshot,
    getAgentThemeServerSnapshot
  );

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
      const userId = `local-u-${Date.now()}`;
      const botId = `local-b-${Date.now()}`;
      const reply = generateAIResponse(trimmed, isAr, profile);
      setLocalMessages(prev => [
        ...prev,
        { id: userId, role: 'user', parts: [{ type: 'text', text: trimmed }] },
        { id: botId, role: 'assistant', parts: [{ type: 'text', text: reply.text }] },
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
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(messageId)) return;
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
  const BackIcon = isAr ? ArrowRight : ArrowLeft;

  return (
    <div
      data-agent-theme={theme}
      dir={isAr ? 'rtl' : 'ltr'}
      className="flex min-h-dvh flex-col bg-[var(--agent-canvas)] text-[var(--agent-ink)] transition-colors duration-200"
    >
      {/* Top Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--agent-border)] bg-[var(--agent-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--agent-border)] px-3 py-1.5 text-xs font-semibold text-[var(--agent-ink-secondary)] hover:bg-[var(--agent-surface-subtle)] transition-colors shrink-0"
            >
              <BackIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{labels.backToPortfolio}</span>
            </Link>

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#3c1e45] flex items-center justify-center p-1.5 shrink-0">
                <BrandMonogram variant="dark" className="w-full h-auto" />
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-sm sm:text-[15px] font-bold truncate">
                  {labels.brandName}
                </h1>
                <p className="hidden md:block text-[11.5px] text-[var(--agent-ink-muted)] truncate">
                  {labels.pageSubtitle}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {activeMessages.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--agent-border)] px-3 py-1.5 text-xs font-semibold text-[var(--agent-ink)] hover:bg-[var(--agent-surface-subtle)] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{labels.newChat}</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={dict.nav.langSwitch}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--agent-border)] px-2.5 py-1.5 text-xs font-semibold text-[var(--agent-ink)] hover:bg-[var(--agent-surface-subtle)] transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{dict.nav.langSwitch}</span>
            </button>

            <button
              type="button"
              onClick={() => setStoredAgentTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label={theme === 'light' ? labels.darkMode : labels.lightMode}
              title={theme === 'light' ? labels.darkMode : labels.lightMode}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--agent-border)] text-[var(--agent-ink)] hover:bg-[var(--agent-surface-subtle)] transition-colors cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Sun className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Conversation Stream */}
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

      {/* Sticky Composer */}
      <footer className="sticky bottom-0 border-t border-[var(--agent-border)] bg-[var(--agent-canvas)]/95 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-3 pb-4 space-y-2">
          <form
            onSubmit={e => {
              e.preventDefault();
              void submitText(input);
            }}
            className="flex items-end gap-2 rounded-2xl border border-[var(--agent-border-strong)] bg-[var(--agent-surface)] p-2 shadow-sm focus-within:border-[var(--agent-accent)] transition-colors"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={e => {
                setInput(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void submitText(input);
                }
              }}
              placeholder={labels.inputPlaceholder}
              aria-label={labels.inputPlaceholder}
              maxLength={2500}
              className="max-h-40 min-h-[42px] flex-1 resize-none bg-transparent px-2.5 py-2 text-[14.5px] leading-relaxed text-[var(--agent-ink)] placeholder:text-[var(--agent-ink-muted)] focus:outline-none"
            />

            {isStreaming ? (
              <button
                type="button"
                onClick={stop}
                aria-label={labels.stop}
                title={labels.stop}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#b4233c] text-white hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Square className="w-4 h-4 fill-current" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label={labels.send}
                title={labels.send}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5e7a2c] text-[#fffcf9] hover:bg-[#4f6724] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Send className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            )}
          </form>

          <p className="text-center text-[11px] text-[var(--agent-ink-muted)]">
            {labels.disclaimer}
          </p>
        </div>
      </footer>
    </div>
  );
};
