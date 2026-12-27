'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Book,
  Grid,
  BookMarked,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { EditorialSectionHeader } from '@/components/common/EditorialSectionHeader';
import { CertificateItem, Dictionary } from '@/lib/schemas';
import { ClosedBookCover } from './ClosedBookCover';
import { DocPage, DetailsPage } from './CertificateBookPage';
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

export const CertificatesSection: React.FC<CertificatesSectionProps> = ({
  lang,
  dict,
  certificates,
}) => {
  const isAr = lang === 'ar';

  const [viewMode, setViewMode] = useState<'book' | 'grid'>('book');
  const [isBookOpen, setIsBookOpen] = useState<boolean>(true);
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [targetPageIndex, setTargetPageIndex] = useState<number>(0);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const [flipType, setFlipType] = useState<'next' | 'prev' | null>(null);
  const [slideDirection, setSlideDirection] = useState<number>(1);
  const [modalCert, setModalCert] = useState<CertificateItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const handleOpenBook = () => {
    setIsBookOpen(true);
  };

  const stripParensCount = (label: string) => label.replace(/\s*\(\d+\)\s*$/, '').trim();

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

  const firstCert = certificates[0];
  const totalPages = certificates.length;
  const currentCert = certificates[currentPageIndex] ?? firstCert;
  const targetCert = certificates[targetPageIndex] ?? firstCert;

  const triggerFlip = React.useCallback(
    (direction: 'next' | 'prev', targetIndexOverride?: number) => {
      if (isFlipping || totalPages === 0) return;

      let nextIdx: number;
      if (typeof targetIndexOverride === 'number') {
        nextIdx = targetIndexOverride;
      } else {
        nextIdx =
          direction === 'next'
            ? (currentPageIndex + 1) % totalPages
            : (currentPageIndex - 1 + totalPages) % totalPages;
      }

      if (nextIdx === currentPageIndex) return;

      setSlideDirection(direction === 'next' ? 1 : -1);
      setTargetPageIndex(nextIdx);
      setFlipType(direction);
      setIsFlipping(true);

      setTimeout(() => {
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

  if (!firstCert || !currentCert || !targetCert || totalPages === 0) {
    return null;
  }

  return (
    <section
      id="certificates"
      className="py-20 sm:py-28 relative overflow-hidden bg-canvas text-ink border-t border-border-hairline scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Editorial Chapter 02 Header with View Mode Toggle */}
        <EditorialSectionHeader
          index="02"
          eyebrow={dict.certificates.badge}
          titleLead={isAr ? 'الشهادات' : 'Verified'}
          titleAccent={isAr ? 'والاعتمادات الرسمية.' : 'credentials.'}
          subtitle={dict.certificates.subtitle}
          actionSlot={
            <div className="inline-flex items-center gap-1.5 p-1 rounded-full bg-surface border border-border-hairline shadow-2xs font-sans">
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

        {certificates.length === 0 ? (
          <div className="text-center py-12 p-8 rounded-2xl border border-border-hairline bg-surface text-ink-muted text-sm font-sans max-w-md mx-auto shadow-2xs">
            {dict.certificates.empty}
          </div>
        ) : (
          <>
            {/* VIEW 1: INTERACTIVE BOOK */}
            {viewMode === 'book' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.55 }}
                className="max-w-4xl mx-auto"
              >
                {/* Book Controls Bar (Vector icons replacing emojis) */}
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
                    onClick={() => {
                      if (!isBookOpen) handleOpenBook();
                      else setIsBookOpen(false);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold text-ink bg-surface hover:bg-surface-subtle border border-border-hairline transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer font-sans"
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

                {/* Closed Book Cover */}
                {!isBookOpen && (
                  <ClosedBookCover
                    isAr={isAr}
                    certificatesCount={certificates.length}
                    onOpenBook={handleOpenBook}
                  />
                )}

                {/* Open Book Spread */}
                {isBookOpen && (
                  <div className="transition-all duration-500">
                    <div className="relative rounded-3xl p-2 sm:p-4 bg-accent border border-accent-hover book-depth-edge">
                      {/* Minimalist Botanical Lime Spine Seam Indicator */}
                      <div
                        className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-lime rounded-b-full z-40 pointer-events-none"
                        aria-hidden="true"
                      />

                      {/* Desktop Prev / Next Navigation Arrows (44px+ hit targets) */}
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

                      {/* Desktop 2-Page Spread */}
                      <div className="hidden md:block">
                        <div className="book-stage relative rounded-2xl overflow-visible min-h-[510px] shadow-sm">
                          <div className="grid grid-cols-2 rounded-2xl overflow-hidden bg-surface border border-border-hairline min-h-[510px]">
                            <div className="relative h-full border-e border-border-hairline">
                              {isAr ? (
                                <DetailsPage
                                  cert={isFlipping && flipType === 'next' ? targetCert : currentCert}
                                  pageNum={
                                    isFlipping && flipType === 'next'
                                      ? targetPageIndex
                                      : currentPageIndex
                                  }
                                  totalPages={totalPages}
                                  isAr={isAr}
                                  dict={dict}
                                  isInteractive={!isFlipping}
                                  isFlipping={isFlipping}
                                  onFlipPrev={() => triggerFlip('prev')}
                                  onFlipNext={() => triggerFlip('next')}
                                />
                              ) : (
                                <DocPage
                                  cert={isFlipping && flipType === 'prev' ? targetCert : currentCert}
                                  pageNum={
                                    isFlipping && flipType === 'prev'
                                      ? targetPageIndex
                                      : currentPageIndex
                                  }
                                  totalPages={totalPages}
                                  isAr={isAr}
                                  isInteractive={!isFlipping}
                                  onInspect={(c) => setModalCert(c)}
                                />
                              )}
                            </div>

                            <div className="relative h-full">
                              {isAr ? (
                                <DocPage
                                  cert={isFlipping && flipType === 'prev' ? targetCert : currentCert}
                                  pageNum={
                                    isFlipping && flipType === 'prev'
                                      ? targetPageIndex
                                      : currentPageIndex
                                  }
                                  totalPages={totalPages}
                                  isAr={isAr}
                                  isInteractive={!isFlipping}
                                  onInspect={(c) => setModalCert(c)}
                                />
                              ) : (
                                <DetailsPage
                                  cert={isFlipping && flipType === 'next' ? targetCert : currentCert}
                                  pageNum={
                                    isFlipping && flipType === 'next'
                                      ? targetPageIndex
                                      : currentPageIndex
                                  }
                                  totalPages={totalPages}
                                  isAr={isAr}
                                  dict={dict}
                                  isInteractive={!isFlipping}
                                  isFlipping={isFlipping}
                                  onFlipPrev={() => triggerFlip('prev')}
                                  onFlipNext={() => triggerFlip('next')}
                                />
                              )}
                            </div>
                          </div>

                          {/* Center Spine */}
                          <div
                            className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-black/5 via-black/15 to-black/5 pointer-events-none z-20"
                            aria-hidden="true"
                          >
                            <div className="w-px h-full mx-auto bg-black/15" />
                          </div>

                          {/* 180-deg Folding Leaf Animations */}
                          {isFlipping && isAr && flipType === 'next' && (
                            <div
                              className="leaf-fold-l-to-r absolute top-0 left-0 w-1/2 h-full z-30 pointer-events-none rounded-l-2xl overflow-hidden"
                              style={{ transformOrigin: 'right center' }}
                            >
                              <div className="leaf-face-front rounded-l-2xl overflow-hidden bg-surface shadow-md border-s border-border-hairline">
                                <DetailsPage
                                  cert={currentCert}
                                  pageNum={currentPageIndex}
                                  totalPages={totalPages}
                                  isAr={isAr}
                                  dict={dict}
                                  isInteractive={false}
                                  onFlipPrev={() => { }}
                                  onFlipNext={() => { }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/5 to-black/15" />
                              </div>
                              <div className="leaf-face-back rounded-r-2xl overflow-hidden bg-surface shadow-md border-e border-border-hairline">
                                <DocPage
                                  cert={targetCert}
                                  pageNum={targetPageIndex}
                                  totalPages={totalPages}
                                  isAr={isAr}
                                  isInteractive={false}
                                />
                                <div className="absolute inset-0 bg-gradient-to-l from-transparent via-black/5 to-black/15" />
                              </div>
                            </div>
                          )}

                          {isFlipping && isAr && flipType === 'prev' && (
                            <div
                              className="leaf-fold-r-to-l absolute top-0 left-1/2 w-1/2 h-full z-30 pointer-events-none rounded-r-2xl overflow-hidden"
                              style={{ transformOrigin: 'left center' }}
                            >
                              <div className="leaf-face-front rounded-r-2xl overflow-hidden bg-surface shadow-md border-e border-border-hairline">
                                <DocPage
                                  cert={currentCert}
                                  pageNum={currentPageIndex}
                                  totalPages={totalPages}
                                  isAr={isAr}
                                  isInteractive={false}
                                />
                                <div className="absolute inset-0 bg-gradient-to-l from-transparent via-black/5 to-black/15" />
                              </div>
                              <div className="leaf-face-back rounded-l-2xl overflow-hidden bg-surface shadow-md border-s border-border-hairline">
                                <DetailsPage
                                  cert={targetCert}
                                  pageNum={targetPageIndex}
                                  totalPages={totalPages}
                                  isAr={isAr}
                                  dict={dict}
                                  isInteractive={false}
                                  onFlipPrev={() => { }}
                                  onFlipNext={() => { }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/5 to-black/15" />
                              </div>
                            </div>
                          )}

                          {isFlipping && !isAr && flipType === 'next' && (
                            <div
                              className="leaf-fold-r-to-l absolute top-0 left-1/2 w-1/2 h-full z-30 pointer-events-none rounded-r-2xl overflow-hidden"
                              style={{ transformOrigin: 'left center' }}
                            >
                              <div className="leaf-face-front rounded-r-2xl overflow-hidden bg-surface shadow-md border-e border-border-hairline">
                                <DetailsPage
                                  cert={currentCert}
                                  pageNum={currentPageIndex}
                                  totalPages={totalPages}
                                  isAr={isAr}
                                  dict={dict}
                                  isInteractive={false}
                                  onFlipPrev={() => { }}
                                  onFlipNext={() => { }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-l from-transparent via-black/5 to-black/15" />
                              </div>
                              <div className="leaf-face-back rounded-l-2xl overflow-hidden bg-surface shadow-md border-s border-border-hairline">
                                <DocPage
                                  cert={targetCert}
                                  pageNum={targetPageIndex}
                                  totalPages={totalPages}
                                  isAr={isAr}
                                  isInteractive={false}
                                />
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/5 to-black/15" />
                              </div>
                            </div>
                          )}

                          {isFlipping && !isAr && flipType === 'prev' && (
                            <div
                              className="leaf-fold-l-to-r absolute top-0 left-0 w-1/2 h-full z-30 pointer-events-none rounded-l-2xl overflow-hidden"
                              style={{ transformOrigin: 'right center' }}
                            >
                              <div className="leaf-face-front rounded-l-2xl overflow-hidden bg-surface shadow-md border-s border-border-hairline">
                                <DocPage
                                  cert={currentCert}
                                  pageNum={currentPageIndex}
                                  totalPages={totalPages}
                                  isAr={isAr}
                                  isInteractive={false}
                                />
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/5 to-black/15" />
                              </div>
                              <div className="leaf-face-back rounded-r-2xl overflow-hidden bg-surface shadow-md border-e border-border-hairline">
                                <DetailsPage
                                  cert={targetCert}
                                  pageNum={targetPageIndex}
                                  totalPages={totalPages}
                                  isAr={isAr}
                                  dict={dict}
                                  isInteractive={false}
                                  onFlipPrev={() => { }}
                                  onFlipNext={() => { }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-l from-transparent via-black/5 to-black/15" />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Mobile View: Reduced nested padding so 375px phones keep full width */}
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
                              onInspect={(c) => setModalCert(c)}
                            />
                            <div className="border-t border-border-hairline pt-2">
                              <DetailsPage
                                cert={currentCert}
                                pageNum={currentPageIndex}
                                totalPages={totalPages}
                                isAr={isAr}
                                dict={dict}
                                isInteractive={true}
                                onFlipPrev={() => triggerFlip('prev')}
                                onFlipNext={() => triggerFlip('next')}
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
                              onClick={() =>
                                triggerFlip(dotIdx > currentPageIndex ? 'next' : 'prev', dotIdx)
                              }
                              aria-label={isAr ? `الصفحة ${dotIdx + 1}` : `Page ${dotIdx + 1}`}
                              aria-current={dotIdx === currentPageIndex ? 'true' : undefined}
                              className="min-w-[28px] min-h-[44px] flex items-center justify-center cursor-pointer"
                            >
                              <span
                                className={`h-2 rounded-full transition-all duration-300 ${dotIdx === currentPageIndex
                                    ? 'w-5 bg-lime'
                                    : 'w-2 bg-canvas/45 hover:bg-canvas/75'
                                  }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* VIEW 2: CLASSIC GRID */}
            {viewMode === 'grid' && (
              <CertificatesGridView
                filteredCerts={filteredCerts}
                filterTabs={filterTabs}
                activeCategory={activeCategory}
                setActiveCategory={setActiveCategory}
                isAr={isAr}
                onInspect={(c) => setModalCert(c)}
              />
            )}
          </>
        )}

        {/* Certificate Zoom Inspection Modal */}
        <CertificateZoomModal
          cert={modalCert}
          isAr={isAr}
          onClose={() => setModalCert(null)}
        />
      </div>
    </section>
  );
};
