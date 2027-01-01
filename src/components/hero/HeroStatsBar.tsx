'use client';

import React from 'react';
import type { ProfileData } from '@/types';
import { toArabicDigits } from '@/lib/utils';

interface StatConfig {
  target: number;
  prefixAr?: string;
  suffixAr?: string;
  prefixEn?: string;
  suffixEn?: string;
}

const statConfigs: Record<number, StatConfig> = {
  0: { target: 11, prefixAr: '+', suffixAr: '', prefixEn: '', suffixEn: '+' },
  1: { target: 320, prefixAr: '+', suffixAr: '', prefixEn: '', suffixEn: '+' },
  2: { target: 100, prefixAr: '', suffixAr: '٪', prefixEn: '', suffixEn: '%' },
};

const StatNumber: React.FC<{ index: number; isAr: boolean }> = ({ index, isAr }) => {
  const config = statConfigs[index] || { target: 10 };

  if (isAr) {
    const arabicNumber = toArabicDigits(config.target);
    return (
      <span dir="ltr" className="inline-flex items-baseline tabular-nums gap-0.5">
        {config.prefixAr && <span className="text-accent font-bold">{config.prefixAr}</span>}
        <span>{arabicNumber}</span>
        {config.suffixAr && <span className="text-accent font-bold">{config.suffixAr}</span>}
      </span>
    );
  }

  return (
    <span dir="ltr" className="inline-flex items-baseline tabular-nums gap-0.5">
      {config.prefixEn && <span className="text-accent font-bold">{config.prefixEn}</span>}
      <span>{config.target}</span>
      {config.suffixEn && <span className="text-accent font-bold">{config.suffixEn}</span>}
    </span>
  );
};

interface HeroStatsBarProps {
  stats: ProfileData['stats'];
  isAr: boolean;
}

export const HeroStatsBar: React.FC<HeroStatsBarProps> = ({ stats, isAr }) => {
  return (
    <div className="rounded-2xl bg-accent-soft/60 border border-accent-border/55 max-w-lg mx-auto lg:mx-0 grid grid-cols-3 divide-x divide-accent-border/60 rtl:divide-x-reverse overflow-hidden">
      {stats.slice(0, 3).map((st, idx: number) => {
        const localizedLabel =
          typeof st.label === 'object' ? (isAr ? st.label.ar : st.label.en) : st.label;

        return (
          <div
            key={idx}
            className="px-3 sm:px-5 py-4 flex flex-col justify-center items-center text-center"
          >
            <div className="text-xl sm:text-[1.75rem] font-extrabold text-plum-deep tracking-tight font-mono leading-none">
              <StatNumber index={idx} isAr={isAr} />
            </div>
            <div className="text-[11px] sm:text-xs text-ink-secondary mt-1.5 font-medium leading-snug font-sans">
              {localizedLabel}
            </div>
          </div>
        );
      })}
    </div>
  );
};
