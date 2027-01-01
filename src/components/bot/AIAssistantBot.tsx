'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Compass, SlidersHorizontal, CheckCircle2 } from 'lucide-react';
import { BOT_ACTION_META, type BotActionId } from '@/lib/botActions';
import { getQuickQuestions } from './botKnowledge';
import { ChatDrawerHeader } from './ChatDrawerHeader';
import { ChatMessageBubble } from './ChatMessageBubble';
import { ChatLauncherButton } from './ChatLauncherButton';
import { ChatWelcomeCard } from './ChatWelcomeCard';
import { ChatComposer } from './ChatComposer';
import { AgentExploreTab } from './AgentExploreTab';
import { AgentProjectScoper, type PrefillContactPayload } from './AgentProjectScoper';
import { useBotConversation } from './useBotConversation';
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

export const AIAssistantBot: React.FC<AIAssistantBotProps> = ({ lang, profile, onSetLang }) => {
  const isAr = lang === 'ar';
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<DrawerTab>('chat');
  const [inputValue, setInputValue] = useState('');
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const { isCopied, copy } = useCopyToClipboard(1800);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { messages, isTyping, streamingId, streamingText, engineMode, sendMessage, reset } =
    useBotConversation({ lang, profile });

  useModalFocus(isOpen, () => setIsOpen(false), drawerRef);

  const quickQuestions = getQuickQuestions(isAr);
  const hasConversation = messages.length > 0;

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isTyping, streamingText.length, isOpen, activeTab]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const flashNotice = (label: string) => {
    setActionNotice(label);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setActionNotice(null), 2800);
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
      setIsOpen(false);
      document.getElementById(meta.sectionId)?.scrollIntoView({ behavior: 'smooth' });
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
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = (text: string) => {
    setActiveTab('chat');
    setInputValue('');
    void sendMessage(text);
  };

  const handleReset = () => {
    reset();
    setInputValue('');
    setActionNotice(null);
    setActiveTab('chat');
    inputRef.current?.focus();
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
      <ChatLauncherButton isAr={isAr} isOpen={isOpen} onToggle={() => setIsOpen(prev => !prev)} />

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

            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-canvas" aria-live="polite">
              {activeTab === 'explore' && (
                <AgentExploreTab isAr={isAr} onAsk={handleSend} onExecuteAction={executeAction} />
              )}

              {activeTab === 'scope' && (
                <AgentProjectScoper isAr={isAr} onApplyToForm={handlePrefillContact} />
              )}

              {activeTab === 'chat' && (
                <>
                  <ChatWelcomeCard
                    isAr={isAr}
                    hasConversation={hasConversation}
                    quickQuestions={quickQuestions}
                    onPickQuestion={handleSend}
                  />

                  {messages.map(msg => (
                    <ChatMessageBubble
                      key={msg.id}
                      message={msg}
                      isAr={isAr}
                      isTyping={isTyping}
                      isStreaming={streamingId === msg.id}
                      displayText={streamingId === msg.id ? streamingText : undefined}
                      isCopied={isCopied(msg.id)}
                      onCopy={(id, text) =>
                        void copy(text.replace(/\*\*/g, '').replace(/`/g, ''), id)
                      }
                      onExecuteAction={executeAction}
                      onFollowUp={handleSend}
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

            <ChatComposer
              isAr={isAr}
              isTyping={isTyping}
              value={inputValue}
              inputRef={inputRef}
              onChange={setInputValue}
              onSend={() => handleSend(inputValue)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
