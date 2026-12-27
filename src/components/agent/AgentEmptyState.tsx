'use client';

import React from 'react';
import { BriefcaseBusiness, Layers, Sparkles, Mail } from 'lucide-react';
import { BrandMonogram } from '@/components/common/BrandMonogram';
import type { Dictionary } from '@/types/dictionary';

interface AgentEmptyStateProps {
  labels: Dictionary['agent'];
  onPickPrompt: (prompt: string) => void;
}

export const AgentEmptyState: React.FC<AgentEmptyStateProps> = ({ labels, onPickPrompt }) => {
  const suggestions = [
    {
      title: labels.promptRecruiterTitle,
      text: labels.promptRecruiterText,
      icon: <BriefcaseBusiness className="w-4 h-4" aria-hidden="true" />,
    },
    {
      title: labels.promptProjectTitle,
      text: labels.promptProjectText,
      icon: <Layers className="w-4 h-4" aria-hidden="true" />,
    },
    {
      title: labels.promptServicesTitle,
      text: labels.promptServicesText,
      icon: <Sparkles className="w-4 h-4" aria-hidden="true" />,
    },
    {
      title: labels.promptContactTitle,
      text: labels.promptContactText,
      icon: <Mail className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center py-8 sm:py-14 text-center space-y-6">
      <div className="w-14 h-14 rounded-2xl bg-[#3c1e45] border border-[var(--agent-border)] flex items-center justify-center p-2.5 shadow-sm">
        <BrandMonogram variant="dark" className="w-full h-auto" />
      </div>

      <div className="space-y-2 max-w-lg">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--agent-border)] bg-[var(--agent-surface)] px-3 py-1 text-[11.5px] font-medium text-[var(--agent-ink-muted)]">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--agent-live)]" aria-hidden="true" />
          <span>{labels.digitalNotice}</span>
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--agent-ink)] pt-1">
          {labels.welcomeTitle}
        </h2>
        <p className="text-sm sm:text-[15px] text-[var(--agent-ink-secondary)] leading-relaxed">
          {labels.welcomeBody}
        </p>
      </div>

      <div className="grid w-full sm:grid-cols-2 gap-3 text-start pt-2">
        {suggestions.map(item => (
          <button
            key={item.title}
            type="button"
            onClick={() => onPickPrompt(item.text)}
            className="group flex flex-col gap-1.5 rounded-2xl border border-[var(--agent-border)] bg-[var(--agent-surface)] p-4 text-start hover:border-[var(--agent-accent)] hover:bg-[var(--agent-surface-subtle)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--agent-accent-ink)]">
              {item.icon}
              <span>{item.title}</span>
            </div>
            <p className="text-[13px] leading-relaxed text-[var(--agent-ink-secondary)]">
              {item.text}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};
