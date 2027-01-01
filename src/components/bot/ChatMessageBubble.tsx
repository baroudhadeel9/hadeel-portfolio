'use client';

import React from 'react';
import { Copy, Check, ArrowUpRight, Zap } from 'lucide-react';
import { SparkleStar } from '@/components/common/BrandMonogram';
import { BOT_ACTION_META, type BotActionId, type BotFollowUp } from '@/lib/botActions';
import { AgentToolTrace } from './AgentToolTrace';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  actionIds?: BotActionId[];
  followUps?: BotFollowUp[];
  traceSteps?: string[];
  timestamp?: string;
  engine?: 'gemini' | 'groq' | 'local';
}

/**
 * Safely renders inline **bold**, `code`, and [label](https://...) tokens
 * as pure React JSX nodes without dangerouslySetInnerHTML.
 */
export function renderInlineFormatted(text: string): React.ReactNode[] {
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
          className="inline-block whitespace-nowrap align-baseline px-1.5 py-0.5 rounded-md bg-canvas border border-border-hairline font-mono text-[11px] text-accent-ink"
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

interface ChatMessageBubbleProps {
  message: ChatMessage;
  isAr: boolean;
  isTyping: boolean;
  isStreaming?: boolean;
  displayText?: string;
  isCopied: boolean;
  onCopy: (id: string, text: string) => void;
  onExecuteAction: (actionId: BotActionId) => void;
  onFollowUp: (query: string) => void;
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  message,
  isAr,
  isTyping,
  isStreaming = false,
  displayText,
  isCopied,
  onCopy,
  onExecuteAction,
  onFollowUp,
}) => {
  const renderedText = displayText ?? message.text;
  return (
    <div className={`flex flex-col ${message.sender === 'user' ? 'items-end' : 'items-start'}`}>
      <div
        className={`group/msg max-w-[92%] rounded-2xl leading-relaxed text-xs ${
          message.sender === 'user'
            ? 'px-4 py-3 bg-plum-deep text-canvas rounded-ee-xs shadow-xs'
            : 'p-3.5 bg-surface text-ink-secondary rounded-es-xs border border-border-hairline shadow-[var(--shadow-subtle)]'
        }`}
      >
        {message.sender === 'bot' && (
          <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-border-hairline">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-ink font-sans">
              <SparkleStar className="w-2.5 h-2.5 shrink-0" />
              <span>{isAr ? 'الوكيل الذكي' : 'AI Agent'}</span>
              {message.engine && (
                <span className="px-1.5 py-0.5 rounded bg-canvas border border-border-hairline text-[9px] font-mono font-semibold text-ink-muted uppercase">
                  {message.engine === 'gemini'
                    ? 'Gemini'
                    : message.engine === 'groq'
                      ? 'Groq'
                      : isAr
                        ? 'موثّق'
                        : 'KB'}
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={() => onCopy(message.id, message.text)}
              aria-label={isAr ? 'نسخ الرد' : 'Copy reply'}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium text-ink-muted hover:text-accent-ink hover:bg-canvas transition-colors cursor-pointer"
            >
              {isCopied ? (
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

        {message.sender === 'bot' && message.traceSteps && message.traceSteps.length > 0 && (
          <AgentToolTrace steps={message.traceSteps} isAr={isAr} />
        )}

        <div className="whitespace-pre-line leading-relaxed font-normal">
          {message.sender === 'bot' ? renderInlineFormatted(renderedText) : renderedText}
          {isStreaming && (
            <span
              aria-hidden="true"
              className="inline-block w-1.5 h-3.5 ms-0.5 align-middle bg-accent animate-pulse rounded-[1px]"
            />
          )}
        </div>

        {!isStreaming && message.actionIds && message.actionIds.length > 0 && (
          <div className="mt-3 pt-2.5 border-t border-border-hairline flex flex-wrap gap-1.5 font-sans">
            {(() => {
              const firstPrimaryIndex = message.actionIds.findIndex(
                id => BOT_ACTION_META[id]?.variant === 'primary'
              );
              return message.actionIds.map((actionId, actionIdx) => {
                const meta = BOT_ACTION_META[actionId];
                if (!meta) return null;
                const label = isAr ? meta.labelAr : meta.labelEn;
                const isPrimary = actionIdx === firstPrimaryIndex;
                return (
                  <button
                    key={actionId}
                    type="button"
                    onClick={() => onExecuteAction(actionId)}
                    className={`min-h-[34px] px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer active:scale-95 inline-flex items-center gap-1 ${
                      isPrimary
                        ? 'bg-live hover:bg-live-hover text-white border border-live'
                        : 'bg-canvas hover:bg-accent-soft text-ink-secondary hover:text-accent-ink border border-border-hairline hover:border-accent-border'
                    }`}
                  >
                    <Zap className="w-3 h-3 shrink-0 opacity-85" aria-hidden="true" />
                    <span>{label}</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </button>
                );
              });
            })()}
          </div>
        )}
      </div>

      {!isStreaming && message.followUps && message.followUps.length > 0 && !isTyping && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {message.followUps.map((fup, fIdx) => (
            <button
              key={fIdx}
              type="button"
              onClick={() => onFollowUp(fup.query)}
              className="min-h-[30px] px-2.5 py-1 rounded-full bg-surface hover:bg-accent-soft border border-border-hairline hover:border-accent-border text-[11px] font-medium text-ink-secondary hover:text-accent-ink transition-colors cursor-pointer"
            >
              {fup.label}
            </button>
          ))}
        </div>
      )}

      {message.timestamp && (
        <span className="text-[10px] text-ink-muted mt-1 px-1 font-mono">{message.timestamp}</span>
      )}
    </div>
  );
};
