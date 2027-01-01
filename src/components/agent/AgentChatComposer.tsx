'use client';

import React from 'react';
import { Send, Square } from 'lucide-react';
import type { Dictionary } from '@/types/dictionary';

interface AgentChatComposerProps {
  isAr: boolean;
  isStreaming: boolean;
  value: string;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  labels: Dictionary['agent'];
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
}

export const AgentChatComposer: React.FC<AgentChatComposerProps> = ({
  isAr,
  isStreaming,
  value,
  textareaRef,
  labels,
  onChange,
  onSubmit,
  onStop,
}) => (
  <footer className="sticky bottom-0 border-t border-[var(--agent-border)] bg-[var(--agent-canvas)]/95 backdrop-blur-md">
    <div className="mx-auto max-w-4xl px-4 sm:px-6 pt-3 pb-4 space-y-2">
      <form
        onSubmit={e => {
          e.preventDefault();
          onSubmit();
        }}
        className="flex items-end gap-2 rounded-2xl border border-[var(--agent-border-strong)] bg-[var(--agent-surface)] p-2 shadow-sm focus-within:border-[var(--agent-accent)] transition-colors"
      >
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={e => {
            onChange(e.target.value);
            e.target.style.height = 'auto';
            e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSubmit();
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
            onClick={onStop}
            aria-label={labels.stop}
            title={labels.stop}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#b4233c] text-white hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Square className="w-4 h-4 fill-current" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim()}
            aria-label={labels.send}
            title={labels.send}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5e7a2c] text-[#fffcf9] hover:bg-[#4f6724] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Send className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        )}
      </form>

      <p className="text-center text-[11px] text-[var(--agent-ink-muted)]">{labels.disclaimer}</p>
    </div>
  </footer>
);
