'use client';

import React, { useState } from 'react';
import { Check, Copy, RefreshCw, ThumbsUp, ThumbsDown, ExternalLink } from 'lucide-react';
import { BrandMonogram } from '@/components/common/BrandMonogram';
import type { Dictionary } from '@/types/dictionary';
import { SafeMarkdown } from './SafeMarkdown';
import { AgentToolPart } from './AgentToolPart';
import type { SearchKnowledgePayload } from './types';

export interface RenderablePart {
  type: string;
  text?: string;
  state?: string;
  output?: unknown;
}

export interface RenderableMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  parts: RenderablePart[];
}

interface AgentMessageItemProps {
  message: RenderableMessage;
  isAr: boolean;
  isLastAssistant: boolean;
  isStreaming: boolean;
  labels: Dictionary['agent'];
  onRegenerate?: () => void;
  onFeedback?: (messageId: string, rating: 'up' | 'down') => void;
}

export const AgentMessageItem: React.FC<AgentMessageItemProps> = ({
  message,
  isAr,
  isLastAssistant,
  isStreaming,
  labels,
  onRegenerate,
  onFeedback,
}) => {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);

  const plainText = message.parts
    .filter(p => p.type === 'text' && typeof p.text === 'string')
    .map(p => p.text ?? '')
    .join('\n\n')
    .trim();

  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-ee-sm bg-[var(--agent-user-bubble)] px-4 py-2.5 text-[14.5px] leading-relaxed text-[var(--agent-user-ink)] shadow-sm whitespace-pre-wrap break-words">
          {plainText}
        </div>
      </div>
    );
  }

  // Deduplicate verified citations from completed `searchKnowledgeBase` tool parts
  const citations = new Map<string, { title: string; sourceUrl?: string }>();
  for (const part of message.parts) {
    if (part.type === 'tool-searchKnowledgeBase' && part.state === 'output-available') {
      const payload = part.output as SearchKnowledgePayload | undefined;
      for (const item of payload?.results ?? []) {
        if (!citations.has(item.title)) {
          citations.set(item.title, { title: item.title, sourceUrl: item.sourceUrl });
        }
      }
    }
  }

  const handleCopy = async () => {
    if (!plainText) return;
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable
    }
  };

  const handleRate = (rating: 'up' | 'down') => {
    setFeedback(rating);
    onFeedback?.(message.id, rating);
  };

  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-xl bg-[#3c1e45] border border-[var(--agent-border)] flex items-center justify-center p-1.5 shrink-0 mt-0.5">
        <BrandMonogram variant="dark" className="w-full h-auto" />
      </div>

      <div className="flex-1 min-w-0 space-y-2">
        {message.parts.map((part, idx) => {
          if (part.type === 'text' && typeof part.text === 'string' && part.text.length > 0) {
            return (
              <SafeMarkdown
                key={`${message.id}-t-${idx}`}
                content={part.text}
                copyLabel={labels.copy}
                copiedLabel={labels.copied}
              />
            );
          }
          if (part.type.startsWith('tool-')) {
            return (
              <AgentToolPart
                key={`${message.id}-tool-${idx}`}
                part={part}
                isAr={isAr}
                labels={labels}
              />
            );
          }
          return null;
        })}

        {isStreaming && isLastAssistant && (
          <span
            className="inline-block w-1.5 h-4 align-middle bg-[var(--agent-accent)] animate-pulse rounded-sm"
            aria-hidden="true"
          />
        )}

        {citations.size > 0 && (
          <div className="pt-1 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[var(--agent-ink-muted)]">
              {labels.sources}:
            </span>
            {[...citations.values()].slice(0, 4).map(cit =>
              cit.sourceUrl ? (
                <a
                  key={cit.title}
                  href={cit.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--agent-border)] bg-[var(--agent-surface)] px-2.5 py-0.5 text-[11px] text-[var(--agent-ink-secondary)] hover:border-[var(--agent-accent)] transition-colors"
                >
                  <span className="truncate max-w-[180px]">{cit.title}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                </a>
              ) : (
                <span
                  key={cit.title}
                  className="inline-flex items-center rounded-full border border-[var(--agent-border)] bg-[var(--agent-surface)] px-2.5 py-0.5 text-[11px] text-[var(--agent-ink-secondary)] truncate max-w-[180px]"
                >
                  {cit.title}
                </span>
              )
            )}
          </div>
        )}

        {!isStreaming && plainText.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? labels.copied : labels.copy}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] text-[var(--agent-ink-muted)] hover:text-[var(--agent-ink)] hover:bg-[var(--agent-surface-subtle)] transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[var(--agent-live)]" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copied ? labels.copied : labels.copy}</span>
            </button>

            {isLastAssistant && onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                aria-label={labels.regenerate}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] text-[var(--agent-ink-muted)] hover:text-[var(--agent-ink)] hover:bg-[var(--agent-surface-subtle)] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{labels.regenerate}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleRate('up')}
              aria-label={labels.helpful}
              aria-pressed={feedback === 'up'}
              className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                feedback === 'up'
                  ? 'text-[var(--agent-live)] bg-[var(--agent-surface-subtle)]'
                  : 'text-[var(--agent-ink-muted)] hover:text-[var(--agent-ink)] hover:bg-[var(--agent-surface-subtle)]'
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleRate('down')}
              aria-label={labels.notHelpful}
              aria-pressed={feedback === 'down'}
              className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                feedback === 'down'
                  ? 'text-[#b4233c] bg-[var(--agent-surface-subtle)]'
                  : 'text-[var(--agent-ink-muted)] hover:text-[var(--agent-ink)] hover:bg-[var(--agent-surface-subtle)]'
              }`}
            >
              <ThumbsDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
