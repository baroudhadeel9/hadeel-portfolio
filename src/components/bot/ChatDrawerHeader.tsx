'use client';

import React from 'react';
import Link from 'next/link';
import { X, RotateCcw, Maximize2, Minimize2, ExternalLink } from 'lucide-react';
import { BrandMonogram } from '@/components/common/BrandMonogram';

interface ChatDrawerHeaderProps {
  isAr: boolean;
  hasConversation: boolean;
  isExpanded: boolean;
  engineMode: 'gemini' | 'groq' | 'local' | null;
  onToggleExpand: () => void;
  onReset: () => void;
  onClose: () => void;
}

export const ChatDrawerHeader: React.FC<ChatDrawerHeaderProps> = ({
  isAr,
  hasConversation,
  isExpanded,
  engineMode,
  onToggleExpand,
  onReset,
  onClose,
}) => (
  <div className="px-4 py-3.5 bg-plum-deep text-canvas flex items-center justify-between gap-2 border-b border-white/10">
    <div className="flex items-center gap-3 min-w-0">
      <div className="w-10 h-10 rounded-xl bg-accent border border-canvas/20 flex items-center justify-center p-1.5 shrink-0">
        <BrandMonogram variant="dark" className="w-full h-auto" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h3
            id="ai-assistant-title"
            className="text-sm font-bold font-display text-canvas truncate"
          >
            {isAr ? 'الوكيل الذكي لهديل' : 'Hadeel’s AI Agent'}
          </h3>
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/12 border border-white/15 text-[10px] font-mono text-canvas shrink-0"
            title={
              engineMode === 'gemini'
                ? isAr
                  ? 'متصل بنموذج Gemini الحي'
                  : 'Powered by live Gemini LLM'
                : engineMode === 'groq'
                  ? isAr
                    ? 'متصل بنموذج Groq الحي'
                    : 'Powered by live Groq LLM'
                  : isAr
                    ? 'قاعدة المعرفة الموثّقة'
                    : 'Verified knowledge engine'
            }
          >
            <span className="w-1.5 h-1.5 rounded-full bg-lime shrink-0" aria-hidden="true" />
            <span>
              {engineMode === 'gemini' || engineMode === 'groq' ? 'AI' : isAr ? 'موثّق' : 'KB'}
            </span>
          </span>
        </div>
        <span className="text-[11px] text-canvas/80 block font-sans truncate">
          {engineMode === 'gemini' || engineMode === 'groq'
            ? isAr
              ? 'ذكاء اصطناعي حي + تنفيذ إجراءات'
              : 'Live LLM + page actions'
            : isAr
              ? 'إجابات موثّقة + تنفيذ إجراءات'
              : 'Verified answers + page actions'}
        </span>
      </div>
    </div>

    <div className="flex items-center gap-1 shrink-0">
      <Link
        href="/chat"
        title={isAr ? 'فتح صفحة المحادثة الكاملة' : 'Open full-screen chat'}
        aria-label={isAr ? 'فتح صفحة المحادثة الكاملة' : 'Open full-screen chat'}
        className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-canvas flex items-center justify-center transition-colors"
      >
        <ExternalLink className="w-4 h-4" aria-hidden="true" />
      </Link>
      <button
        type="button"
        onClick={onToggleExpand}
        title={isExpanded ? (isAr ? 'تصغير' : 'Compact') : isAr ? 'توسيع' : 'Expand'}
        aria-label={
          isExpanded
            ? isAr
              ? 'تصغير نافذة المساعد'
              : 'Compact chat window'
            : isAr
              ? 'توسيع نافذة المساعد'
              : 'Expand chat window'
        }
        className="hidden sm:flex w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-canvas items-center justify-center transition-colors cursor-pointer"
      >
        {isExpanded ? (
          <Minimize2 className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Maximize2 className="w-4 h-4" aria-hidden="true" />
        )}
      </button>
      {hasConversation && (
        <button
          type="button"
          onClick={onReset}
          title={isAr ? 'محادثة جديدة' : 'New chat'}
          aria-label={isAr ? 'بدء محادثة جديدة' : 'Reset conversation'}
          className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-canvas flex items-center justify-center transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        aria-label={isAr ? 'إغلاق نافذة المساعد الذكي' : 'Close AI assistant drawer'}
        className="w-9 h-9 rounded-xl bg-white/10 hover:bg-accent text-canvas flex items-center justify-center transition-colors cursor-pointer"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  </div>
);
