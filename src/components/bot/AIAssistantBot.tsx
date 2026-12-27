'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Send,
  ArrowUpRight,
  CornerDownLeft,
  MessageSquare,
  Compass,
  SlidersHorizontal,
  CheckCircle2,
} from 'lucide-react';
import { SparkleStar } from '@/components/common/BrandMonogram';
import { BOT_ACTION_META, type BotActionId, type BotFollowUp } from '@/lib/botActions';
import { getInitialBotGreeting, getQuickQuestions, generateAIResponse } from './botKnowledge';
import { ChatDrawerHeader } from './ChatDrawerHeader';
import { ChatMessageBubble, renderInlineFormatted, type ChatMessage } from './ChatMessageBubble';
import { AgentExploreTab } from './AgentExploreTab';
import { AgentProjectScoper, type PrefillContactPayload } from './AgentProjectScoper';
import { Dictionary, ProfileData, type Locale } from '@/types';
import { useModalFocus } from '@/hooks/useModalFocus';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import { getWhatsAppUrl } from '@/lib/site';

interface AIAssistantBotProps {
  lang: 'ar' | 'en';
  dict?: Dictionary;
  profile: ProfileData;
  onSetLang?: (locale: Locale) => void;
}

type DrawerTab = 'chat' | 'explore' | 'scope';

const SESSION_KEY = 'hadeel_ai_chat_v2';
const MAX_INPUT_CHARS = 1200;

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

export const AIAssistantBot: React.FC<AIAssistantBotProps> = ({ lang, profile, onSetLang }) => {
  const isAr = lang === 'ar';
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<DrawerTab>('chat');
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState('');
  const [engineMode, setEngineMode] = useState<'groq' | 'local' | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [conversationMessages, setConversationMessages] =
    useState<ChatMessage[]>(loadSessionMessages);
  const { isCopied, copy } = useCopyToClipboard(1800);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const streamTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const messageIdCounter = useRef(conversationMessages.length);

  useModalFocus(isOpen, () => setIsOpen(false), drawerRef);

  const quickQuestions = getQuickQuestions(isAr);
  const hasConversation = conversationMessages.length > 0;

  useEffect(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(conversationMessages.slice(-24)));
    } catch {
      // Storage may be restricted
    }
  }, [conversationMessages]);

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversationMessages.length, isTyping, streamingText.length, isOpen, activeTab]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    };
  }, []);

  const flashNotice = (label: string) => {
    setActionNotice(label);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setActionNotice(null), 2800);
  };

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

  const executeAction = (actionId: BotActionId) => {
    const meta = BOT_ACTION_META[actionId];
    if (!meta) return;

    if (meta.drawerTab) {
      setActiveTab(meta.drawerTab);
      flashNotice(isAr ? 'تم فتح مخطّط المشروع التفاعلي' : 'Opened Interactive Project Scoper');
      return;
    }

    if (meta.switchLang) {
      onSetLang?.(meta.switchLang);
      flashNotice(isAr ? `تم تبديل اللغة: ${meta.labelAr}` : `Executed: ${meta.labelEn}`);
      return;
    }

    if (meta.sectionId) {
      const el = document.getElementById(meta.sectionId);
      setIsOpen(false);
      el?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (actionId === 'open_whatsapp') {
      window.open(getWhatsAppUrl(profile.contact.phoneIntl), '_blank', 'noopener,noreferrer');
      flashNotice(isAr ? 'تم فتح واتساب' : 'Opened WhatsApp');
      return;
    }

    if (actionId === 'open_github') {
      window.open(profile.contact.github, '_blank', 'noopener,noreferrer');
      return;
    }

    if (actionId === 'open_linkedin') {
      window.open(profile.contact.linkedin, '_blank', 'noopener,noreferrer');
      return;
    }

    if (meta.externalUrl) {
      window.open(meta.externalUrl, '_blank', 'noopener,noreferrer');
      flashNotice(isAr ? `تم فتح ${meta.labelAr}` : `Opened ${meta.labelEn}`);
    }
  };

  const handlePrefillContact = (payload: PrefillContactPayload) => {
    window.dispatchEvent(new CustomEvent('hadeel:prefill-contact', { detail: payload }));
    setIsOpen(false);
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    setConversationMessages([]);
    setIsTyping(false);
    setStreamingId(null);
    setStreamingText('');
    setInputValue('');
    setActionNotice(null);
    setActiveTab('chat');
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    inputRef.current?.focus();
  };

  const handleCopyMessage = (id: string, text: string) => {
    const plain = text.replace(/\*\*/g, '').replace(/`/g, '');
    void copy(plain, id);
  };

  const handleSendMessage = async (userText: string) => {
    const trimmed = userText.trim().slice(0, MAX_INPUT_CHARS);
    if (!trimmed || isTyping) return;

    setActiveTab('chat');
    abortControllerRef.current?.abort();
    if (streamTimerRef.current) clearInterval(streamTimerRef.current);
    setStreamingId(null);
    setStreamingText('');

    const controller = new AbortController();
    abortControllerRef.current = controller;

    messageIdCounter.current += 1;
    const userMessage: ChatMessage = {
      id: `msg_user_${messageIdCounter.current}`,
      sender: 'user',
      text: trimmed,
      timestamp: formatNowTime(isAr),
    };

    const nextHistory = [...conversationMessages, userMessage];
    setConversationMessages(nextHistory);
    setInputValue('');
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
          text?: string;
          actionIds?: BotActionId[];
          followUps?: BotFollowUp[];
        };
        if (data.success && data.text) {
          messageIdCounter.current += 1;
          setEngineMode('groq');
          botReply = {
            id: `msg_bot_${messageIdCounter.current}`,
            sender: 'bot',
            text: data.text,
            actionIds: data.actionIds,
            followUps: data.followUps,
            traceSteps: isAr
              ? ['استدعاء نموذج Groq عبر /api/chat', 'تصفية الإجراءات المسموحة عبر Zod']
              : ['Called Groq model via /api/chat', 'Validated allowed actions via Zod'],
            timestamp: formatNowTime(isAr),
            engine: 'groq',
          };
        }
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
    }

    if (controller.signal.aborted) return;

    if (!botReply) {
      messageIdCounter.current += 1;
      setEngineMode('local');
      const fallback = generateAIResponse(trimmed, isAr, profile);
      botReply = {
        id: `msg_bot_${messageIdCounter.current}`,
        sender: 'bot',
        text: fallback.text,
        actionIds: fallback.actionIds,
        followUps: fallback.followUps,
        traceSteps: fallback.traceSteps,
        timestamp: formatNowTime(isAr),
        engine: 'local',
      };
    }

    setConversationMessages(prev => [...prev, botReply]);
    setIsTyping(false);
    revealReplySmoothly(botReply);
  };

  const tabs: { id: DrawerTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'chat',
      label: isAr ? 'المحادثة' : 'Chat',
      icon: <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'explore',
      label: isAr ? 'استكشف' : 'Explore',
      icon: <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'scope',
      label: isAr ? 'خطّط مشروع' : 'Scope',
      icon: <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
  ];

  return (
    <>
      {/* Sleek Deep-Plum Floating Copilot Launcher */}
      <div
        className={`fixed bottom-4 sm:bottom-6 ${
          isAr ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
        } z-40`}
      >
        <motion.button
          type="button"
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setIsOpen(prev => !prev)}
          className="relative min-h-[48px] min-w-[48px] px-4 py-2.5 rounded-full bg-[#3c1e45] hover:bg-accent text-canvas border border-white/15 shadow-[0_14px_34px_-10px_rgba(60,30,69,0.52)] flex items-center justify-center gap-2 cursor-pointer font-sans transition-colors"
          aria-label={
            isOpen
              ? isAr
                ? 'إغلاق الوكيل الذكي'
                : 'Close AI agent'
              : isAr
                ? 'فتح مساعد هديل الذكي'
                : 'Open HB Copilot'
          }
          aria-expanded={isOpen}
          aria-haspopup="dialog"
        >
          {isOpen ? (
            <X className="w-5 h-5 text-canvas" aria-hidden="true" />
          ) : (
            <SparkleStar className="w-4 h-4 shrink-0" />
          )}
          <span className="text-xs font-semibold hidden sm:inline tracking-tight">
            {isOpen ? (isAr ? 'إغلاق' : 'Close') : isAr ? 'مساعد هديل · AI' : 'HB Copilot'}
          </span>
        </motion.button>
      </div>

      {/* Multi-Mode AI Copilot Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={drawerRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ai-assistant-title"
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ type: 'spring', damping: 28, stiffness: 360 }}
            className={`fixed bottom-20 sm:bottom-24 ${
              isAr ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
            } z-50 ${
              isExpanded
                ? 'w-[calc(100vw-2rem)] sm:w-[540px] h-[min(740px,84vh)]'
                : 'w-[calc(100vw-2rem)] sm:w-[428px] h-[min(620px,82vh)]'
            } bg-surface rounded-[1.75rem] border border-border-hairline shadow-[0_28px_70px_-20px_rgba(35,24,41,0.34)] flex flex-col overflow-hidden text-ink font-sans focus:outline-none transition-[width,height] duration-200`}
          >
            <ChatDrawerHeader
              isAr={isAr}
              hasConversation={hasConversation}
              isExpanded={isExpanded}
              engineMode={engineMode}
              onToggleExpand={() => setIsExpanded(prev => !prev)}
              onReset={handleReset}
              onClose={() => setIsOpen(false)}
            />

            {/* Integrated 3-Mode Copilot Switcher */}
            <div className="px-3 py-2 bg-surface border-b border-border-hairline">
              <div
                role="tablist"
                aria-label={isAr ? 'أوضاع الوكيل الذكي' : 'Agent modes'}
                className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-canvas border border-border-hairline"
              >
                {tabs.map(tab => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-surface text-ink shadow-2xs border border-border-hairline'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {tab.icon}
                      <span className="truncate">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Execution Notice */}
            <AnimatePresence>
              {actionNotice && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="px-4 py-2 bg-lime-soft border-b border-lime-border text-ink text-[11px] font-semibold flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-live shrink-0" aria-hidden="true" />
                  <span className="truncate">{actionNotice}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Active Mode Body */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-canvas" aria-live="polite">
              {activeTab === 'explore' && (
                <AgentExploreTab
                  isAr={isAr}
                  onAsk={query => void handleSendMessage(query)}
                  onExecuteAction={executeAction}
                />
              )}

              {activeTab === 'scope' && (
                <AgentProjectScoper isAr={isAr} onApplyToForm={handlePrefillContact} />
              )}

              {activeTab === 'chat' && (
                <>
                  <div className="p-4 rounded-2xl bg-surface border border-border-hairline shadow-[var(--shadow-subtle)] space-y-3.5">
                    <div className="flex items-center gap-2 text-[11px] font-mono font-bold tracking-wider uppercase text-accent-ink">
                      <SparkleStar className="w-3 h-3 shrink-0" />
                      <span>{isAr ? 'مرحباً بك' : 'WELCOME'}</span>
                    </div>
                    <div className="whitespace-pre-line text-xs text-ink-secondary leading-relaxed">
                      {renderInlineFormatted(getInitialBotGreeting(isAr))}
                    </div>

                    {!hasConversation && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {quickQuestions.map((chip, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => void handleSendMessage(chip.query)}
                            className="group min-h-[42px] px-3 py-2 rounded-xl bg-canvas hover:bg-accent-soft border border-border-hairline hover:border-accent-border text-start transition-colors cursor-pointer flex items-center justify-between gap-2"
                          >
                            <span className="text-[11px] font-semibold text-ink group-hover:text-accent-ink leading-snug">
                              {chip.label}
                            </span>
                            <ArrowUpRight
                              className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent shrink-0"
                              aria-hidden="true"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {conversationMessages.map(msg => (
                    <ChatMessageBubble
                      key={msg.id}
                      message={msg}
                      isAr={isAr}
                      isTyping={isTyping}
                      isStreaming={streamingId === msg.id}
                      displayText={streamingId === msg.id ? streamingText : undefined}
                      isCopied={isCopied(msg.id)}
                      onCopy={handleCopyMessage}
                      onExecuteAction={executeAction}
                      onFollowUp={query => void handleSendMessage(query)}
                    />
                  ))}

                  {isTyping && (
                    <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl rounded-es-xs bg-surface border border-border-hairline shadow-[var(--shadow-subtle)]">
                      <div className="flex items-center gap-1" aria-hidden="true">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" />
                        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:0.18s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:0.36s]" />
                      </div>
                      <span className="text-[11px] text-ink-muted font-sans">
                        {isAr
                          ? 'جاري البحث والتحليل وتجهيز الإجراءات...'
                          : 'Searching portfolio & preparing actions...'}
                      </span>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Persistent Chat Composer */}
            <div className="p-3 bg-surface border-t border-border-hairline space-y-2">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  maxLength={MAX_INPUT_CHARS}
                  value={inputValue}
                  onChange={e => setInputValue(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void handleSendMessage(inputValue);
                    }
                  }}
                  placeholder={
                    isAr
                      ? 'اسأل عن المشاريع، الخدمات، أو خطّط مشروعك...'
                      : 'Ask anything, navigate sections, or scope work...'
                  }
                  aria-label={isAr ? 'اكتب استفسارك هنا' : 'Type your message'}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-canvas border border-border-hairline focus:outline-none focus:bg-surface focus:border-accent focus:ring-2 focus:ring-accent/15 text-xs sm:text-sm text-ink placeholder:text-ink-muted/75"
                />
                <button
                  type="button"
                  onClick={() => void handleSendMessage(inputValue)}
                  disabled={!inputValue.trim() || isTyping}
                  aria-label={isAr ? 'إرسال الرسالة' : 'Send message'}
                  className="w-11 h-11 rounded-xl bg-live hover:bg-[#4f6824] text-white disabled:opacity-40 transition-colors cursor-pointer shadow-xs active:scale-95 flex items-center justify-center shrink-0"
                >
                  {isAr ? (
                    <CornerDownLeft className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Send className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <div className="flex items-center justify-between text-[10px] text-ink-muted font-sans px-1">
                <span>
                  {isAr
                    ? 'يدعم خطوات التحقق، التخطيط التفاعلي، وتعبئة نموذج التواصل تلقائياً.'
                    : 'Includes tool traces, project scoping & contact auto-fill.'}
                </span>
                {inputValue.length > 900 && (
                  <span className="font-mono">
                    {inputValue.length}/{MAX_INPUT_CHARS}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
