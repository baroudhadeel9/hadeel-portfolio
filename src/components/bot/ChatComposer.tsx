'use client';

import React from 'react';
import { CornerDownLeft, Send } from 'lucide-react';
import { MAX_BOT_INPUT_CHARS } from './useBotConversation';

interface ChatComposerProps {
  isAr: boolean;
  isTyping: boolean;
  value: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onSend: () => void;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  isAr,
  isTyping,
  value,
  inputRef,
  onChange,
  onSend,
}) => (
  <div className="p-3 bg-surface border-t border-border-hairline space-y-2">
    <div className="flex items-center gap-2">
      <input
        ref={inputRef}
        type="text"
        maxLength={MAX_BOT_INPUT_CHARS}
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSend();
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
        onClick={onSend}
        disabled={!value.trim() || isTyping}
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
      {value.length > 900 && (
        <span className="font-mono">
          {value.length}/{MAX_BOT_INPUT_CHARS}
        </span>
      )}
    </div>
  </div>
);
