'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Send,
  RotateCcw,
  Copy,
  Check,
  ArrowUpRight,
  CornerDownLeft,
  MessageSquareText,
} from 'lucide-react';
import { BrandMonogram, SparkleStar } from '@/components/common/BrandMonogram';
import {
  getInitialBotGreeting,
  getQuickQuestions,
  generateAIResponse,
  BotAction,
  BotFollowUp,
} from './botKnowledge';
import { Dictionary, ProfileData } from '@/lib/schemas';
import { useModalFocus } from '@/hooks/useModalFocus';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  actions?: BotAction[];
  followUps?: BotFollowUp[];
  timestamp?: string;
}

interface AIAssistantBotProps {
  lang: 'ar' | 'en';
  dict?: Dictionary;
  profile: ProfileData;
}

/**
 * Safely renders inline **bold**, `code`, and [label](https://...) tokens
 * as pure React JSX nodes without dangerouslySetInnerHTML.
 */
function renderInlineFormatted(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          dir="ltr"
          className="px-1.5 py-0.5 rounded-md bg-canvas border border-border-hairline font-mono text-[11px] text-accent-ink"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/.exec(part);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-ink font-semibold underline decoration-accent/40 underline-offset-2 hover:text-accent hover:decoration-accent"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function formatNowTime(isAr: boolean): string {
  return new Date().toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const AIAssistantBot: React.FC<AIAssistantBotProps> = ({ lang, profile }) => {
  const isAr = lang === 'ar';
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [conversationMessages, setConversationMessages] = useState<ChatMessage[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messageIdCounter = useRef(0);

  useModalFocus(isOpen, () => setIsOpen(false), drawerRef);

  const quickQuestions = getQuickQuestions(isAr);
  const hasConversation = conversationMessages.length > 0;

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversationMessages.length, isTyping, isOpen]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const closeBotAndScroll = (sectionId: string) => {
    setIsOpen(false);
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    setConversationMessages([]);
    setIsTyping(false);
    setInputValue('');
    inputRef.current?.focus();
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      const plain = text.replace(/\*\*/g, '').replace(/`/g, '');
      await navigator.clipboard.writeText(plain);
      setCopiedId(id);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleSendMessage = async (userText: string) => {
    const trimmed = userText.trim();
    if (!trimmed || isTyping) return;

    abortControllerRef.current?.abort();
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
          messages: nextHistory.slice(-12).map((m) => ({
            role: m.sender,
            text: m.text.slice(0, 1500),
          })),
        }),
        signal: controller.signal,
      });

      if (res.ok) {
        const data = (await res.json()) as { success?: boolean; text?: string };
        if (data.success && data.text) {
          messageIdCounter.current += 1;
          botReply = {
            id: `msg_bot_${messageIdCounter.current}`,
            sender: 'bot',
            text: data.text,
            timestamp: formatNowTime(isAr),
          };
        }
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      // Fall back gracefully to verified local portfolio responses
    }

    if (controller.signal.aborted) return;

    if (!botReply) {
      messageIdCounter.current += 1;
      const fallback = generateAIResponse(trimmed, isAr, profile, closeBotAndScroll);
      botReply = {
        id: `msg_bot_${messageIdCounter.current}`,
        sender: 'bot',
        text: fallback.text,
        actions: fallback.actions,
        followUps: fallback.followUps,
        timestamp: formatNowTime(isAr),
      };
    }

    setConversationMessages((prev) => [...prev, botReply]);
    setIsTyping(false);
  };

  return (
    <>
      {/* Editorial Dusty Plum Floating Launcher (Harmonizes with 60-30-10 Palette) */}
      <div
        className={`fixed bottom-4 sm:bottom-6 ${
          isAr ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
        } z-40`}
      >
        <motion.button
          type="button"
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setIsOpen((prev) => !prev)}
          className="relative min-h-[48px] min-w-[48px] px-3.5 sm:px-4.5 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-canvas border border-canvas/25 shadow-[0_14px_32px_-10px_rgba(95,60,94,0.5)] flex items-center justify-center gap-2.5 cursor-pointer font-sans transition-colors"
          aria-label={
            isOpen
              ? isAr
                ? 'إغلاق المساعد الذكي'
                : 'Close AI assistant'
              : isAr
                ? 'اسأل المساعد الذكي'
                : 'Ask AI assistant'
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
            {isOpen ? (isAr ? 'إغلاق' : 'Close') : isAr ? 'مساعد هديل الذكي' : 'Ask HB Assistant'}
          </span>
        </motion.button>
      </div>

      {/* Accessible Slide-over Editorial Assistant Drawer */}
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
            } z-50 w-[calc(100vw-2rem)] sm:w-[416px] max-h-[80vh] h-[580px] bg-surface rounded-[1.75rem] border border-border-hairline shadow-[0_28px_70px_-20px_rgba(35,24,41,0.3)] flex flex-col overflow-hidden text-ink font-sans focus:outline-none`}
          >
            {/* Branded Dusty Plum Header */}
            <div className="px-4 py-3.5 bg-accent text-canvas flex items-center justify-between gap-2 border-b border-accent-hover">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-accent-hover border border-canvas/20 flex items-center justify-center p-1.5 shrink-0">
                  <BrandMonogram variant="dark" className="w-full h-auto" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3
                      id="ai-assistant-title"
                      className="text-sm font-bold font-display text-canvas truncate"
                    >
                      {isAr ? 'مساعد هديل الذكي' : 'Hadeel’s AI Assistant'}
                    </h3>
                    <span
                      className="w-2 h-2 rounded-full bg-lime shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-[11px] text-canvas/85 block font-mono truncate">
                    {isAr ? 'إجابات موثقة من بيانات البورتفوليو' : 'Grounded in verified portfolio'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {hasConversation && (
                  <button
                    type="button"
                    onClick={handleReset}
                    title={isAr ? 'محادثة جديدة' : 'New chat'}
                    aria-label={isAr ? 'بدء محادثة جديدة' : 'Reset conversation'}
                    className="w-9 h-9 rounded-xl bg-accent-hover/80 hover:bg-canvas/20 text-canvas flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={isAr ? 'إغلاق نافذة المساعد الذكي' : 'Close AI assistant drawer'}
                  className="w-9 h-9 rounded-xl bg-accent-hover/80 hover:bg-ink text-canvas flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Chat Stream */}
            <div
              className="flex-1 p-4 overflow-y-auto space-y-4 bg-canvas text-xs sm:text-sm"
              aria-live="polite"
            >
              {/* Refined Welcome Card + 2x2 Starter Prompts */}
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
                        onClick={() => handleSendMessage(chip.query)}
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

              {/* Conversation Messages */}
              {conversationMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`group/msg max-w-[90%] rounded-2xl leading-relaxed text-xs ${
                      msg.sender === 'user'
                        ? 'px-4 py-3 bg-accent text-canvas rounded-ee-xs shadow-xs'
                        : 'p-3.5 bg-surface text-ink-secondary rounded-es-xs border border-border-hairline shadow-[var(--shadow-subtle)]'
                    }`}
                  >
                    {msg.sender === 'bot' && (
                      <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-border-hairline">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-ink font-sans">
                          <SparkleStar className="w-2.5 h-2.5 shrink-0" />
                          <span>{isAr ? 'المساعد الذكي' : 'Assistant'}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, msg.text)}
                          aria-label={isAr ? 'نسخ الرد' : 'Copy reply'}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium text-ink-muted hover:text-accent-ink hover:bg-canvas transition-colors cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-live" aria-hidden="true" />
                              <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>{isAr ? 'نسخ' : 'Copy'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    <div className="whitespace-pre-line leading-relaxed font-normal">
                      {msg.sender === 'bot' ? renderInlineFormatted(msg.text) : msg.text}
                    </div>

                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-border-hairline flex flex-wrap gap-1.5 font-sans">
                        {msg.actions.map((act, aIdx) => (
                          <button
                            key={aIdx}
                            type="button"
                            onClick={act.action}
                            className={`min-h-[34px] px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer active:scale-95 inline-flex items-center gap-1 ${
                              act.variant === 'primary'
                                ? 'bg-lime hover:bg-lime-hover text-ink border border-lime-border'
                                : 'bg-canvas hover:bg-accent-soft text-ink-secondary hover:text-accent-ink border border-border-hairline hover:border-accent-border'
                            }`}
                          >
                            <span>{act.label}</span>
                            <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Contextual Follow-up Suggestions */}
                  {msg.followUps && msg.followUps.length > 0 && !isTyping && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {msg.followUps.map((fup, fIdx) => (
                        <button
                          key={fIdx}
                          type="button"
                          onClick={() => handleSendMessage(fup.query)}
                          className="min-h-[30px] px-2.5 py-1 rounded-full bg-surface hover:bg-accent-soft border border-border-hairline hover:border-accent-border text-[11px] font-medium text-ink-secondary hover:text-accent-ink transition-colors cursor-pointer"
                        >
                          {fup.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.timestamp && (
                    <span className="text-[10px] text-ink-muted mt-1 px-1 font-mono">
                      {msg.timestamp}
                    </span>
                  )}
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl rounded-es-xs bg-surface border border-border-hairline shadow-[var(--shadow-subtle)]">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:0.18s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:0.36s]" />
                  </div>
                  <span className="text-[11px] text-ink-muted font-sans">
                    {isAr ? 'جاري التحقق والإجابة...' : 'Preparing answer...'}
                  </span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Compact Quick Topics Bar (only shown once chatting starts) */}
            {hasConversation && (
              <div className="px-3 py-2 bg-surface border-t border-border-hairline flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <MessageSquareText
                  className="w-3.5 h-3.5 text-accent shrink-0"
                  aria-hidden="true"
                />
                {quickQuestions.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isTyping}
                    onClick={() => handleSendMessage(chip.query)}
                    className="min-h-[30px] px-2.5 py-1 rounded-full bg-canvas hover:bg-accent-soft border border-border-hairline hover:border-accent-border text-ink-secondary hover:text-accent-ink text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            )}

            {/* Input Composer */}
            <div className="p-3 bg-surface border-t border-border-hairline space-y-2">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(inputValue);
                    }
                  }}
                  placeholder={
                    isAr
                      ? 'اسأل عن المشاريع، المهارات، أو التوظيف...'
                      : 'Ask about projects, stack, or hiring...'
                  }
                  aria-label={isAr ? 'اكتب استفسارك هنا' : 'Type your message'}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-canvas border border-border-hairline focus:outline-none focus:bg-surface focus:border-accent focus:ring-2 focus:ring-accent/15 text-xs sm:text-sm text-ink placeholder:text-ink-muted/75"
                />
                <button
                  type="button"
                  onClick={() => handleSendMessage(inputValue)}
                  disabled={!inputValue.trim() || isTyping}
                  aria-label={isAr ? 'إرسال الرسالة' : 'Send message'}
                  className="w-11 h-11 rounded-xl bg-lime hover:bg-lime-hover text-ink disabled:opacity-40 transition-colors cursor-pointer shadow-xs active:scale-95 flex items-center justify-center shrink-0"
                >
                  {isAr ? (
                    <CornerDownLeft className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Send className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <p className="text-[10px] text-center text-ink-muted font-sans">
                {isAr
                  ? 'يعمل محلياً من بيانات ملف هديل الموثقة — إجابات فورية بدون تخمين.'
                  : 'Runs locally on verified portfolio data — instant, grounded answers.'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
