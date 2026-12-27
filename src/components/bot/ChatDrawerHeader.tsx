'use client';

import React from 'react';
import { X, RotateCcw } from 'lucide-react';
import { BrandMonogram } from '@/components/common/BrandMonogram';

interface ChatDrawerHeaderProps {
  isAr: boolean;
  hasConversation: boolean;
  onReset: () => void;
  onClose: () => void;
}

export const ChatDrawerHeader: React.FC<ChatDrawerHeaderProps> = ({
  isAr,
  hasConversation,
  onReset,
  onClose,
}) => (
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
          <span className="w-2 h-2 rounded-full bg-lime shrink-0" aria-hidden="true" />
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
          onClick={onReset}
          title={isAr ? 'محادثة جديدة' : 'New chat'}
          aria-label={isAr ? 'بدء محادثة جديدة' : 'Reset conversation'}
          className="w-9 h-9 rounded-xl bg-accent-hover/80 hover:bg-canvas/20 text-canvas flex items-center justify-center transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        aria-label={isAr ? 'إغلاق نافذة المساعد الذكي' : 'Close AI assistant drawer'}
        className="w-9 h-9 rounded-xl bg-accent-hover/80 hover:bg-ink text-canvas flex items-center justify-center transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  </div>
);
