'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SparkleStar } from '@/components/common/BrandMonogram';
import type { BotFollowUp } from '@/lib/botActions';
import { getInitialBotGreeting } from './botKnowledge';
import { renderInlineFormatted } from './ChatMessageBubble';

interface ChatWelcomeCardProps {
  isAr: boolean;
  hasConversation: boolean;
  quickQuestions: BotFollowUp[];
  onPickQuestion: (query: string) => void;
}

export const ChatWelcomeCard: React.FC<ChatWelcomeCardProps> = ({
  isAr,
  hasConversation,
  quickQuestions,
  onPickQuestion,
}) => (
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
            onClick={() => onPickQuestion(chip.query)}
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
);
