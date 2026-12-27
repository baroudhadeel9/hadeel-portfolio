'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CertificateItem, Dictionary } from '@/lib/schemas';
import { DocPage, DetailsPage } from './CertificateBookPage';

interface CertificateMobileBookProps {
  certificates: CertificateItem[];
  currentCert: CertificateItem;
  currentPageIndex: number;
  totalPages: number;
  slideDirection: number;
  isAr: boolean;
  dict: Dictionary;
  onFlip: (direction: 'next' | 'prev', targetIndexOverride?: number) => void;
  onInspect: (cert: CertificateItem) => void;
}

export const CertificateMobileBook: React.FC<CertificateMobileBookProps> = ({
  certificates,
  currentCert,
  currentPageIndex,
  totalPages,
  slideDirection,
  isAr,
  dict,
  onFlip,
  onInspect,
}) => {
  return (
    <div className="block md:hidden">
      <AnimatePresence mode="wait" custom={slideDirection}>
        <motion.div
          key={currentPageIndex}
          custom={slideDirection}
          variants={{
            enter: (direction: number) => ({
              x: direction > 0 ? (isAr ? -36 : 36) : isAr ? 36 : -36,
              opacity: 0,
              scale: 0.98,
            }),
            center: {
              x: 0,
              opacity: 1,
              scale: 1,
              transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
            },
            exit: (direction: number) => ({
              x: direction > 0 ? (isAr ? 36 : -36) : isAr ? -36 : 36,
              opacity: 0,
              scale: 0.98,
              transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
            }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          className="space-y-3 rounded-2xl bg-surface p-2 sm:p-4 border border-border-hairline shadow-sm"
        >
          <DocPage
            cert={currentCert}
            pageNum={currentPageIndex}
            totalPages={totalPages}
            isAr={isAr}
            isInteractive={true}
            onInspect={onInspect}
          />
          <div className="border-t border-border-hairline pt-2">
            <DetailsPage
              cert={currentCert}
              pageNum={currentPageIndex}
              totalPages={totalPages}
              isAr={isAr}
              dict={dict}
              isInteractive={true}
              onFlipPrev={() => onFlip('prev')}
              onFlipNext={() => onFlip('next')}
            />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Touch Pagination Dots with 44px minimum height hit areas */}
      <div className="flex flex-wrap items-center justify-center gap-0.5 pt-2">
        {certificates.map((_, dotIdx) => (
          <button
            key={dotIdx}
            type="button"
            onClick={() => onFlip(dotIdx > currentPageIndex ? 'next' : 'prev', dotIdx)}
            aria-label={isAr ? `الصفحة ${dotIdx + 1}` : `Page ${dotIdx + 1}`}
            aria-current={dotIdx === currentPageIndex ? 'true' : undefined}
            className="min-w-[28px] min-h-[44px] flex items-center justify-center cursor-pointer"
          >
            <span
              className={`h-2 rounded-full transition-all duration-300 ${
                dotIdx === currentPageIndex ? 'w-5 bg-lime' : 'w-2 bg-canvas/45 hover:bg-canvas/75'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
};
