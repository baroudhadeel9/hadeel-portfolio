'use client';

import React from 'react';
import { CertificateItem, Dictionary } from '@/lib/schemas';
import { DocPage, DetailsPage } from './CertificateBookPage';

interface FlippingLeafProps {
  foldFromLeft: boolean;
  frontKind: 'doc' | 'details';
  currentCert: CertificateItem;
  currentPageIndex: number;
  targetCert: CertificateItem;
  targetPageIndex: number;
  totalPages: number;
  isAr: boolean;
  dict: Dictionary;
}

const noop = () => {};

/**
 * Single parametric 180-degree folding leaf shared by all 4 RTL/LTR × next/prev
 * transitions, replacing four duplicated JSX blocks.
 */
const FlippingLeaf: React.FC<FlippingLeafProps> = ({
  foldFromLeft,
  frontKind,
  currentCert,
  currentPageIndex,
  targetCert,
  targetPageIndex,
  totalPages,
  isAr,
  dict,
}) => {
  const renderFace = (kind: 'doc' | 'details', cert: CertificateItem, pageNum: number) =>
    kind === 'doc' ? (
      <DocPage
        cert={cert}
        pageNum={pageNum}
        totalPages={totalPages}
        isAr={isAr}
        isInteractive={false}
      />
    ) : (
      <DetailsPage
        cert={cert}
        pageNum={pageNum}
        totalPages={totalPages}
        isAr={isAr}
        dict={dict}
        isInteractive={false}
        onFlipPrev={noop}
        onFlipNext={noop}
      />
    );

  const backKind: 'doc' | 'details' = frontKind === 'doc' ? 'details' : 'doc';

  return (
    <div
      className={`${
        foldFromLeft
          ? 'leaf-fold-l-to-r left-0 rounded-l-2xl'
          : 'leaf-fold-r-to-l left-1/2 rounded-r-2xl'
      } absolute top-0 w-1/2 h-full z-30 pointer-events-none overflow-hidden`}
      style={{ transformOrigin: foldFromLeft ? 'right center' : 'left center' }}
    >
      <div
        className={`leaf-face-front ${
          foldFromLeft ? 'rounded-l-2xl border-s' : 'rounded-r-2xl border-e'
        } overflow-hidden bg-surface shadow-md border-border-hairline`}
      >
        {renderFace(frontKind, currentCert, currentPageIndex)}
        <div
          className={`absolute inset-0 ${
            foldFromLeft
              ? 'bg-gradient-to-r from-transparent via-black/5 to-black/15'
              : 'bg-gradient-to-l from-transparent via-black/5 to-black/15'
          }`}
        />
      </div>

      <div
        className={`leaf-face-back ${
          foldFromLeft ? 'rounded-r-2xl border-e' : 'rounded-l-2xl border-s'
        } overflow-hidden bg-surface shadow-md border-border-hairline`}
      >
        {renderFace(backKind, targetCert, targetPageIndex)}
        <div
          className={`absolute inset-0 ${
            foldFromLeft
              ? 'bg-gradient-to-l from-transparent via-black/5 to-black/15'
              : 'bg-gradient-to-r from-transparent via-black/5 to-black/15'
          }`}
        />
      </div>
    </div>
  );
};

interface CertificateBookSpreadProps {
  currentCert: CertificateItem;
  currentPageIndex: number;
  targetCert: CertificateItem;
  targetPageIndex: number;
  totalPages: number;
  isAr: boolean;
  dict: Dictionary;
  isFlipping: boolean;
  flipType: 'next' | 'prev' | null;
  onFlip: (direction: 'next' | 'prev') => void;
  onInspect: (cert: CertificateItem) => void;
}

export const CertificateBookSpread: React.FC<CertificateBookSpreadProps> = ({
  currentCert,
  currentPageIndex,
  targetCert,
  targetPageIndex,
  totalPages,
  isAr,
  dict,
  isFlipping,
  flipType,
  onFlip,
  onInspect,
}) => {
  const detailsCert = isFlipping && flipType === 'next' ? targetCert : currentCert;
  const detailsIdx = isFlipping && flipType === 'next' ? targetPageIndex : currentPageIndex;
  const docCert = isFlipping && flipType === 'prev' ? targetCert : currentCert;
  const docIdx = isFlipping && flipType === 'prev' ? targetPageIndex : currentPageIndex;

  const docNode = (
    <DocPage
      cert={docCert}
      pageNum={docIdx}
      totalPages={totalPages}
      isAr={isAr}
      isInteractive={!isFlipping}
      onInspect={onInspect}
    />
  );

  const detailsNode = (
    <DetailsPage
      cert={detailsCert}
      pageNum={detailsIdx}
      totalPages={totalPages}
      isAr={isAr}
      dict={dict}
      isInteractive={!isFlipping}
      isFlipping={isFlipping}
      onFlipPrev={() => onFlip('prev')}
      onFlipNext={() => onFlip('next')}
    />
  );

  const foldFromLeft = isAr ? flipType === 'next' : flipType === 'prev';
  const frontKind: 'doc' | 'details' = flipType === 'next' ? 'details' : 'doc';

  return (
    <div className="hidden md:block">
      <div className="book-stage relative rounded-2xl overflow-visible min-h-[510px] shadow-sm">
        <div className="grid grid-cols-2 rounded-2xl overflow-hidden bg-surface border border-border-hairline min-h-[510px]">
          <div className="relative h-full border-e border-border-hairline">
            {isAr ? detailsNode : docNode}
          </div>
          <div className="relative h-full">{isAr ? docNode : detailsNode}</div>
        </div>

        {/* Center Spine */}
        <div
          className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-black/5 via-black/15 to-black/5 pointer-events-none z-20"
          aria-hidden="true"
        >
          <div className="w-px h-full mx-auto bg-black/15" />
        </div>

        {isFlipping && flipType && (
          <FlippingLeaf
            foldFromLeft={foldFromLeft}
            frontKind={frontKind}
            currentCert={currentCert}
            currentPageIndex={currentPageIndex}
            targetCert={targetCert}
            targetPageIndex={targetPageIndex}
            totalPages={totalPages}
            isAr={isAr}
            dict={dict}
          />
        )}
      </div>
    </div>
  );
};
