'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Award,
  ShieldCheck,
  Eye,
  Copy,
  Check,
  Clock,
  ChevronRight,
  ChevronLeft,
  Star,
  ExternalLink,
} from 'lucide-react';
import { CertificateItem, Dictionary } from '@/lib/schemas';

interface DocPageProps {
  cert: CertificateItem;
  pageNum: number;
  totalPages: number;
  isAr: boolean;
  isInteractive?: boolean;
  onInspect?: (cert: CertificateItem) => void;
}

export const DocPage: React.FC<DocPageProps> = ({
  cert,
  pageNum,
  totalPages,
  isAr,
  isInteractive = true,
  onInspect,
}) => {
  return (
    <div className="h-full flex flex-col justify-between p-3 sm:p-6 bg-surface relative overflow-hidden select-none">
      {/* Warm tactile cotton-paper gutter curve shadow towards spine */}
      <div
        className={`hidden md:block absolute top-0 bottom-0 ${
          isAr
            ? 'left-0 bg-gradient-to-r from-[#231829]/8 via-[#7a5179]/4 to-transparent'
            : 'right-0 bg-gradient-to-l from-[#231829]/8 via-[#7a5179]/4 to-transparent'
        } w-10 pointer-events-none z-10`}
        aria-hidden="true"
      />

      {/* Header Info */}
      <div className="flex items-center justify-between gap-2 text-xs text-ink-secondary pb-3 border-b border-border-hairline">
        <span className="font-mono text-xs font-semibold tracking-wider text-ink-muted">
          {isAr ? `صفحة ${pageNum + 1} من ${totalPages}` : `PAGE ${pageNum + 1} OF ${totalPages}`}
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-accent-soft text-accent-ink text-xs font-semibold border border-accent-border flex items-center gap-1 font-sans">
          <Award className="w-3 h-3 text-accent shrink-0" aria-hidden="true" />
          <span className="truncate max-w-[160px]">{cert.issuer}</span>
        </span>
      </div>

      {/* Native Button Trigger Around Certificate Canvas */}
      <button
        type="button"
        disabled={!isInteractive}
        aria-label={
          isInteractive
            ? isAr
              ? `تكبير شهادة ${cert.titleAr}`
              : `Inspect ${cert.title} certificate`
            : undefined
        }
        onClick={() => isInteractive && onInspect?.(cert)}
        className={`my-3 md:my-auto relative aspect-[16/11] w-full rounded-xl overflow-hidden border border-border-hairline bg-surface-subtle shadow-sm group ${
          isInteractive ? 'cursor-pointer' : 'pointer-events-none'
        }`}
      >
        <Image
          src={cert.image}
          alt={cert.title}
          fill
          sizes="(max-width: 768px) 100vw, 450px"
          className="object-cover group-hover:scale-102 transition-transform duration-300"
        />

        {isInteractive && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-ink/35 backdrop-blur-[1px] transition-opacity">
            <span className="px-3.5 py-1.5 rounded-full bg-surface text-ink text-xs font-semibold flex items-center gap-1.5 shadow-lg font-sans">
              <Eye className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              <span>{isAr ? 'تكبير الشهادة الأصلية' : 'Inspect Certificate'}</span>
            </span>
          </div>
        )}

        <div
          className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-surface/95 backdrop-blur-xs border border-border-hairline shadow-xs"
          aria-hidden="true"
        >
          <ShieldCheck className="w-4 h-4 text-live" />
        </div>
      </button>

      {/* Bottom Hint */}
      <div className="pt-2 flex items-center justify-between text-xs text-ink-muted font-medium font-sans">
        <span>{cert.date || (isAr ? 'اعتماد موثق' : 'Verified Credential')}</span>
        <span>{isAr ? 'اضغط للمعاينة والتكبير' : 'Click to inspect'}</span>
      </div>
    </div>
  );
};

interface DetailsPageProps {
  cert: CertificateItem;
  pageNum: number;
  totalPages: number;
  isAr: boolean;
  dict: Dictionary;
  isInteractive?: boolean;
  isFlipping?: boolean;
  onFlipPrev: () => void;
  onFlipNext: () => void;
}

export const DetailsPage: React.FC<DetailsPageProps> = ({
  cert,
  pageNum,
  totalPages,
  isAr,
  dict,
  isInteractive = true,
  isFlipping = false,
  onFlipPrev,
  onFlipNext,
}) => {
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="h-full flex flex-col justify-between p-3 sm:p-6 bg-surface relative overflow-hidden select-none">
      {/* Warm tactile cotton-paper gutter curve shadow towards spine */}
      <div
        className={`hidden md:block absolute top-0 bottom-0 ${
          isAr
            ? 'right-0 bg-gradient-to-l from-[#231829]/8 via-[#7a5179]/4 to-transparent'
            : 'left-0 bg-gradient-to-r from-[#231829]/8 via-[#7a5179]/4 to-transparent'
        } w-10 pointer-events-none z-10`}
        aria-hidden="true"
      />

      {/* Category & Title */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-accent-soft text-accent-ink border border-accent-border font-sans">
            {isAr ? cert.categoryLabel.ar : cert.categoryLabel.en}
          </span>
          {cert.highlight && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-ink bg-lime-soft px-2.5 py-0.5 rounded-full border border-lime-border font-sans">
              <Star className="w-3 h-3 fill-live text-live" aria-hidden="true" />
              <span>{isAr ? 'مميزة' : 'Featured'}</span>
            </span>
          )}
        </div>

        <h3 className="text-base sm:text-lg font-bold text-ink leading-snug font-display">
          {isAr ? cert.titleAr : cert.title}
        </h3>
      </div>

      {/* Description */}
      <div className="my-3 md:my-auto py-1">
        <div className="p-3.5 rounded-xl bg-surface-subtle border border-border-hairline text-xs text-ink-secondary leading-relaxed font-sans">
          {isAr ? cert.description.ar : cert.description.en}
        </div>
      </div>

      {/* Verification & Hours */}
      <div className="space-y-2.5">
        {cert.verificationCode ? (
          <div className="p-3 rounded-xl bg-accent-soft/60 border border-accent-border flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <span className="text-ink-muted block text-xs font-semibold font-sans">
                {dict.certificates.verifyCode}
              </span>
              <span className="font-mono text-ink font-bold truncate block mt-0.5 text-xs">
                {cert.verificationCode}
              </span>
            </div>
            {isInteractive && (
              <button
                type="button"
                onClick={() => handleCopyCode(cert.verificationCode!)}
                aria-label={isAr ? 'نسخ كود التحقق' : 'Copy verification code'}
                className="min-w-[44px] min-h-[44px] rounded-lg bg-surface hover:bg-surface-subtle border border-border-hairline text-ink-secondary hover:text-ink transition-colors cursor-pointer shadow-2xs shrink-0 flex items-center justify-center"
                title={isAr ? 'نسخ الكود' : 'Copy Code'}
              >
                {copiedCode ? (
                  <Check className="w-4 h-4 text-live" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        ) : (
          <div className="p-2.5 rounded-xl bg-surface-subtle border border-border-hairline text-xs text-ink-secondary flex items-center gap-2 font-medium font-sans">
            <ShieldCheck className="w-4 h-4 text-live shrink-0" aria-hidden="true" />
            <span className="truncate">{cert.verificationType}</span>
          </div>
        )}

        {cert.hours && (
          <div className="flex items-center justify-between gap-2 text-xs text-ink-secondary font-medium px-3 py-2 rounded-xl bg-surface-subtle border border-border-hairline font-sans">
            <span className="inline-flex items-center gap-2 min-w-0">
              <Clock className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
              <span className="truncate">{isAr ? cert.hoursAr : cert.hours}</span>
            </span>
          </div>
        )}

        {cert.verifyUrl && isInteractive && (
          <a
            href={cert.verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] w-full px-3 py-2 rounded-xl bg-lime-soft hover:bg-lime/60 border border-lime-border text-ink text-xs font-bold flex items-center justify-center gap-1.5 transition-colors font-sans"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-live shrink-0" aria-hidden="true" />
            <span>{isAr ? 'تحقق رسمي من المصدر' : 'Verify Online'}</span>
            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Page Turning Navigation Buttons (44px min height) */}
      <div className="pt-4 mt-3 border-t border-border-hairline flex items-center justify-between gap-2 font-sans">
        <button
          type="button"
          disabled={!isInteractive || isFlipping}
          onClick={onFlipPrev}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-surface-subtle hover:bg-accent-soft active:scale-95 text-ink text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
        >
          <ChevronRight
            className={`w-3.5 h-3.5 ${isAr ? '' : 'rotate-180'}`}
            aria-hidden="true"
          />
          <span>{isAr ? 'السابقة' : 'Prev'}</span>
        </button>

        <span className="text-xs font-mono font-bold text-ink px-2">
          {pageNum + 1} / {totalPages}
        </span>

        <button
          type="button"
          disabled={!isInteractive || isFlipping}
          onClick={onFlipNext}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-lime hover:bg-lime-hover active:scale-95 text-ink text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs disabled:opacity-50"
        >
          <span>{isAr ? 'التالية' : 'Next'}</span>
          <ChevronLeft
            className={`w-3.5 h-3.5 ${isAr ? '' : 'rotate-180'}`}
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
};
