'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { SparkleStar } from '@/components/common/BrandMonogram';

interface ChatLauncherButtonProps {
  isAr: boolean;
  isOpen: boolean;
  onToggle: () => void;
}

export const ChatLauncherButton: React.FC<ChatLauncherButtonProps> = ({
  isAr,
  isOpen,
  onToggle,
}) => (
  <div
    className={`fixed bottom-4 sm:bottom-6 ${
      isAr ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
    } z-40`}
  >
    <motion.button
      type="button"
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.96 }}
      onClick={onToggle}
      className="relative min-h-[48px] min-w-[48px] px-4 py-2.5 rounded-full bg-[#3c1e45] hover:bg-accent text-canvas border border-white/15 shadow-[0_14px_34px_-10px_rgba(60,30,69,0.52)] flex items-center justify-center gap-2 cursor-pointer font-sans transition-colors"
      aria-label={
        isOpen
          ? isAr
            ? 'إغلاق الوكيل الذكي'
            : 'Close AI agent'
          : isAr
            ? 'فتح مساعد هديل الذكي'
            : 'Open HB Copilot'
      }
      aria-expanded={isOpen}
      aria-haspopup="dialog"
    >
      {isOpen ? (
        <X className="w-5 h-5 text-canvas" aria-hidden="true" />
      ) : (
        <SparkleStar className="w-4 h-4 shrink-0" />
      )}
      <span className="text-xs font-semibold hidden sm:inline tracking-tight">
        {isOpen ? (isAr ? 'إغلاق' : 'Close') : isAr ? 'مساعد هديل · AI' : 'HB Copilot'}
      </span>
    </motion.button>
  </div>
);
