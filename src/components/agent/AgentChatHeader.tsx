'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Globe, Moon, Plus, Sun } from 'lucide-react';
import { BrandMonogram } from '@/components/common/BrandMonogram';
import type { Dictionary } from '@/types/dictionary';

interface AgentChatHeaderProps {
  isAr: boolean;
  theme: 'light' | 'dark';
  hasMessages: boolean;
  langSwitchLabel: string;
  labels: Dictionary['agent'];
  onReset: () => void;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
}

export const AgentChatHeader: React.FC<AgentChatHeaderProps> = ({
  isAr,
  theme,
  hasMessages,
  langSwitchLabel,
  labels,
  onReset,
  onToggleLanguage,
  onToggleTheme,
}) => {
  const BackIcon = isAr ? ArrowRight : ArrowLeft;

  return (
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
          {hasMessages && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--agent-border)] px-3 py-1.5 text-xs font-semibold text-[var(--agent-ink)] hover:bg-[var(--agent-surface-subtle)] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{labels.newChat}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={langSwitchLabel}
            className="inline-flex items-center gap-1 rounded-xl border border-[var(--agent-border)] px-2.5 py-1.5 text-xs font-semibold text-[var(--agent-ink)] hover:bg-[var(--agent-surface-subtle)] transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{langSwitchLabel}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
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
  );
};
