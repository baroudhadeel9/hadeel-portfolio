'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { BookOpen, Book, Grid, BookMarked, ChevronLeft, ChevronRight } from 'lucide-react';
import { EditorialSectionHeader } from '@/components/common/EditorialSectionHeader';
import { CertificateItem, Dictionary } from '@/lib/schemas';
import { ClosedBookCover } from './ClosedBookCover';
import { CertificateBookSpread } from './CertificateBookSpread';
import { CertificateMobileBook } from './CertificateMobileBook';
import { CertificatesGridView } from './CertificatesGridView';

const CertificateZoomModal = dynamic(
  () => import('./CertificateZoomModal').then((mod) => mod.CertificateZoomModal),
  { ssr: false }
);

interface CertificatesSectionProps {
  lang: 'ar' | 'en';
  dict: Dictionary;
  certificates: CertificateItem[];
}

const stripParensCount = (label: string) => label.replace(/\s*\(\d+\)\s*$/, '').trim();

export const CertificatesSection: React.FC<CertificatesSectionProps> = ({
  lang,
  dict,
  certificates,
}) => {
  const isAr = lang === 'ar';

  const [viewMode, setViewMode] = useState<'book' | 'grid'>('book');
  const [isBookOpen, setIsBookOpen] = useState(true);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [targetPageIndex, setTargetPageIndex] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipType, setFlipType] = useState<'next' | 'prev' | null>(null);
  const [slideDirection, setSlideDirection] = useState(1);
  const [modalCert, setModalCert] = useState<CertificateItem | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    };
  }, []);

  const totalPages = certificates.length;

  const triggerFlip = useCallback(
    (direction: 'next' | 'prev', targetIndexOverride?: number) => {
      if (isFlipping || totalPages === 0) return;

      const nextIdx =
        typeof targetIndexOverride === 'number'
          ? targetIndexOverride
          : direction === 'next'
            ? (currentPageIndex + 1) % totalPages
            : (currentPageIndex - 1 + totalPages) % totalPages;

      if (nextIdx === currentPageIndex) return;

      setSlideDirection(direction === 'next' ? 1 : -1);
      setTargetPageIndex(nextIdx);
      setFlipType(direction);
      setIsFlipping(true);

      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
      flipTimerRef.current = setTimeout(() => {
        setCurrentPageIndex(nextIdx);
        setIsFlipping(false);
        setFlipType(null);
      }, 600);
    },
    [isFlipping, currentPageIndex, totalPages]
  );

  // Keyboard arrow navigation when book view is open and zoom modal is closed
  useEffect(() => {
    if (!isBookOpen || viewMode !== 'book' || modalCert) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        triggerFlip(isAr ? 'prev' : 'next');
      } else if (e.key === 'ArrowLeft') {
        triggerFlip(isAr ? 'next' : 'prev');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBookOpen, viewMode, modalCert, isAr, triggerFlip]);

  const firstCert = certificates[0];
  const currentCert = certificates[currentPageIndex] ?? firstCert;
  const targetCert = certificates[targetPageIndex] ?? firstCert;

  if (!firstCert || !currentCert || !targetCert || totalPages === 0) {
    return null;
  }

  const filterTabs = [
    { key: 'all', label: stripParensCount(dict.certificates.filterAll), count: certificates.length },
    {
      key: 'ai',
      label: stripParensCount(dict.certificates.filterAI),
      count: certificates.filter((c) => c.category === 'ai').length,
    },
    {
      key: 'architecture',
      label: stripParensCount(dict.certificates.filterArchitecture),
      count: certificates.filter((c) => c.category === 'architecture').length,
    },
    {
      key: 'foundations',
      label: stripParensCount(dict.certificates.filterFoundations),
      count: certificates.filter((c) => c.category === 'foundations').length,
    },
    {
      key: 'web',
      label: stripParensCount(dict.certificates.filterWeb),
      count: certificates.filter((c) => c.category === 'web').length,
    },
    {
      key: 'javascript',
      label: stripParensCount(dict.certificates.filterJS),
      count: certificates.filter((c) => c.category === 'javascript').length,
    },
    {
      key: 'python',
      label: stripParensCount(dict.certificates.filterPython),
      count: certificates.filter((c) => c.category === 'python').length,
    },
  ];

  const filteredCerts =
    activeCategory === 'all'
      ? certificates
      : certificates.filter((c) => c.category === activeCategory);

  return (
    <section
      id="certificates"
      className="py-20 sm:py-28 relative overflow-hidden bg-surface text-ink border-t border-border-hairline scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <EditorialSectionHeader
          index="02"
          eyebrow={dict.certificates.badge}
          titleLead={isAr ? 'الشهادات' : 'Verified'}
          titleAccent={isAr ? 'والاعتمادات الرسمية.' : 'credentials.'}
          subtitle={dict.certificates.subtitle}
          actionSlot={
            <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-canvas border border-border-hairline shadow-2xs font-sans">
              <button
                type="button"
                onClick={() => setViewMode('book')}
                aria-pressed={viewMode === 'book'}
                className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'book'
                    ? 'bg-accent text-white shadow-xs'
                    : 'text-ink-secondary hover:bg-surface-subtle'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{dict.certificates.interactiveBook}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-accent text-white shadow-xs'
                    : 'text-ink-secondary hover:bg-surface-subtle'
                }`}
              >
                <Grid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{dict.certificates.gridView}</span>
              </button>
            </div>
          }
        />

        {viewMode === 'book' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.55 }}
            className="max-w-4xl mx-auto"
          >
            {/* Book Controls Bar */}
            <div className="mb-4 flex items-center justify-between text-xs px-1 sm:px-2 font-sans">
              <span className="text-ink-secondary font-medium flex items-center gap-2">
                {isBookOpen ? (
                  <BookOpen className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                ) : (
                  <Book className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
                )}
                <span>
                  {isBookOpen
                    ? dict.certificates.bookOpenTitle
                    : dict.certificates.bookClosedTitle}
                </span>
                <span className="hidden sm:inline-block text-xs text-ink-muted font-mono">
                  ({currentPageIndex + 1} / {totalPages})
                </span>
              </span>

              <button
                type="button"
                onClick={() => setIsBookOpen((prev) => !prev)}
                className="min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold text-ink bg-canvas hover:bg-surface-subtle border border-border-hairline transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer font-sans"
              >
                {isBookOpen ? (
                  <>
                    <BookMarked className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                    <span>{dict.certificates.closeBook}</span>
                  </>
                ) : (
                  <>
                    <BookOpen className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                    <span>{dict.certificates.openBook}</span>
                  </>
                )}
              </button>
            </div>

            {!isBookOpen ? (
              <ClosedBookCover
                isAr={isAr}
                certificatesCount={certificates.length}
                onOpenBook={() => setIsBookOpen(true)}
              />
            ) : (
              <div className="relative rounded-3xl p-2 sm:p-4 bg-accent border border-accent-hover book-depth-edge">
                <div
                  className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-lime rounded-b-full z-40 pointer-events-none"
                  aria-hidden="true"
                />

                {/* Desktop Side Arrows */}
                <div className="hidden lg:flex items-center justify-between absolute -inset-x-5 top-1/2 -translate-y-1/2 pointer-events-none z-30">
                  <button
                    type="button"
                    disabled={isFlipping}
                    onClick={() => triggerFlip(isAr ? 'next' : 'prev')}
                    className="pointer-events-auto w-11 h-11 rounded-full bg-surface text-ink hover:text-accent shadow-lg border border-border-hairline hover:scale-105 active:scale-95 transition-all disabled:opacity-40 cursor-pointer flex items-center justify-center"
                    title={isAr ? dict.certificates.nextPage : dict.certificates.prevPage}
                    aria-label={isAr ? dict.certificates.nextPage : dict.certificates.prevPage}
                  >
                    <ChevronRight
                      className={`w-5 h-5 ${isAr ? '' : 'rotate-180'}`}
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    disabled={isFlipping}
                    onClick={() => triggerFlip(isAr ? 'prev' : 'next')}
                    className="pointer-events-auto w-11 h-11 rounded-full bg-surface text-ink hover:text-accent shadow-lg border border-border-hairline hover:scale-105 active:scale-95 transition-all disabled:opacity-40 cursor-pointer flex items-center justify-center"
                    title={isAr ? dict.certificates.prevPage : dict.certificates.nextPage}
                    aria-label={isAr ? dict.certificates.prevPage : dict.certificates.nextPage}
                  >
                    <ChevronLeft
                      className={`w-5 h-5 ${isAr ? '' : 'rotate-180'}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <CertificateBookSpread
                  currentCert={currentCert}
                  currentPageIndex={currentPageIndex}
                  targetCert={targetCert}
                  targetPageIndex={targetPageIndex}
                  totalPages={totalPages}
                  isAr={isAr}
                  dict={dict}
                  isFlipping={isFlipping}
                  flipType={flipType}
                  onFlip={triggerFlip}
                  onInspect={setModalCert}
                />

                <CertificateMobileBook
                  certificates={certificates}
                  currentCert={currentCert}
                  currentPageIndex={currentPageIndex}
                  totalPages={totalPages}
                  slideDirection={slideDirection}
                  isAr={isAr}
                  dict={dict}
                  onFlip={triggerFlip}
                  onInspect={setModalCert}
                />
              </div>
            )}
          </motion.div>
        )}

        {viewMode === 'grid' && (
          <CertificatesGridView
            filteredCerts={filteredCerts}
            filterTabs={filterTabs}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            isAr={isAr}
            onInspect={setModalCert}
          />
        )}

        <CertificateZoomModal cert={modalCert} isAr={isAr} onClose={() => setModalCert(null)} />
      </div>
    </section>
  );
};
