'use client';

import React from 'react';
import { BookOpen } from 'lucide-react';
import { BrandMonogram } from '@/components/common/BrandMonogram';

interface ClosedBookCoverProps {
  isAr: boolean;
  certificatesCount: number;
  onOpenBook: () => void;
}

export const ClosedBookCover: React.FC<ClosedBookCoverProps> = ({
  isAr,
  certificatesCount,
  onOpenBook,
}) => {
  return (
    <div className="flex justify-center py-6 sm:py-8">
      <div className="relative w-full max-w-[345px] sm:max-w-[390px] pe-3 pb-2">
        {/* Layered Cotton-Paper Page Block Peeking Behind Hardcover */}
        <div
          aria-hidden="true"
          className="absolute inset-y-3 start-4 end-0.5 rounded-se-2xl rounded-ee-2xl bg-surface-subtle border border-border-strong shadow-md"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-2 start-3 end-1.5 rounded-se-2xl rounded-ee-2xl bg-surface border border-border-hairline"
        />

        {/* Hardcover Monograph Front Board */}
        <div className="relative w-full aspect-[1/1.32] rounded-ss-[4.5rem] rounded-se-3xl rounded-ee-3xl rounded-es-3xl p-7 sm:p-9 flex flex-col justify-between items-center text-center group transition-all duration-300 hover:-translate-y-1 shadow-[0_28px_60px_-22px_rgba(35,24,41,0.38)] border border-accent-hover bg-accent overflow-hidden">
          {/* Fine Embossed Inner Frame */}
          <div
            aria-hidden="true"
            className="absolute inset-3.5 rounded-ss-[3.75rem] rounded-se-[1.25rem] rounded-ee-[1.25rem] rounded-es-[1.25rem] border border-canvas/15 pointer-events-none"
          />

          {/* Subtle Lime Spine Edge */}
          <div
            className="absolute top-0 bottom-0 end-0 w-2 bg-lime/90 z-20 pointer-events-none"
            aria-hidden="true"
          />

          {/* Top Folio Micro Label */}
          <div className="flex flex-col items-center w-full pt-3 z-10 space-y-5">
            <span className="px-3.5 py-1 rounded-full bg-accent-hover/80 border border-canvas/20 text-[11px] font-mono text-canvas uppercase tracking-[0.16em]">
              {isAr ? 'أرشيف الاعتمادات' : 'Credential Folio'}
            </span>

            {/* Bespoke Cream Orbital HB Monogram matching Hero */}
            <BrandMonogram
              variant="dark"
              className="w-48 sm:w-56 h-auto transition-transform duration-300 group-hover:scale-105"
            />

            <div className="space-y-1.5">
              <h3 className="text-xl sm:text-2xl font-bold text-canvas font-display tracking-tight">
                {isAr ? 'م. هديل عماد بارود' : 'Eng. Hadeel Emad Baroud'}
              </h3>

              <p className="text-xs sm:text-sm text-canvas/90 font-sans">
                {isAr
                  ? `جامعة الأزهر · ${certificatesCount} شهادات مهنية معتمدة`
                  : `Al-Azhar University · ${certificatesCount} Verified Credentials`}
              </p>
            </div>
          </div>

          {/* Bottom Lime Open Folio CTA */}
          <div className="w-full pt-4 z-10">
            <button
              type="button"
              onClick={onOpenBook}
              aria-label={
                isAr ? 'فتح وتصفح ألبوم الشهادات المعتمدة' : 'Open verified certificates album'
              }
              className="min-h-[46px] w-full py-3 px-6 rounded-xl bg-lime hover:bg-lime-hover text-ink font-bold text-sm font-sans shadow-md active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4 text-ink" aria-hidden="true" />
              <span>{isAr ? 'تصفح ألبوم الشهادات المعتمدة' : 'Explore Verified Album'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
