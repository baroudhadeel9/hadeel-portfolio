'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  Sparkles,
  ShieldCheck,
  Eye,
  Copy,
  Check,
  Clock,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { CertificateItem, Dictionary } from '@/lib/schemas';
import { CERT_QR } from '@/data/certificateQr';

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
    <div className="h-full flex flex-col justify-between p-5 sm:p-6 bg-white relative overflow-hidden select-none">
      {/* Gutter curve shadow towards spine */}
      <div
        className={`hidden md:block absolute top-0 bottom-0 ${isAr
            ? 'left-0 bg-gradient-to-r from-black/8 to-transparent'
            : 'right-0 bg-gradient-to-l from-black/8 to-transparent'
          } w-8 pointer-events-none z-10`}
      />

      {/* Header Info */}
      <div className="flex items-center justify-between text-xs text-zinc-700 pb-3 border-b border-zinc-100">
        <span className="font-mono text-[11px] font-semibold tracking-wider text-zinc-600">
          {isAr ? `صفحة ${pageNum + 1} من ${totalPages}` : `PAGE ${pageNum + 1} OF ${totalPages}`}
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 text-[11px] font-semibold border border-indigo-200/60 flex items-center gap-1">
          <Sparkles className="w-2.5 h-2.5 text-indigo-600" />
          <span>{cert.issuer}</span>
        </span>
      </div>

      {/* Certificate Framed Canvas */}
      <div
        role={isInteractive ? 'button' : undefined}
        tabIndex={isInteractive ? 0 : undefined}
        aria-label={isInteractive ? (isAr ? `تكبير شهادة ${cert.titleAr}` : `Inspect ${cert.title} certificate`) : undefined}
        onKeyDown={(e) => {
          if (isInteractive && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onInspect?.(cert);
          }
        }}
        onClick={() => isInteractive && onInspect?.(cert)}
        className={`my-4 relative aspect-[16/11] md:aspect-auto md:flex-1 md:min-h-[230px] rounded-xl overflow-hidden border border-zinc-200/80 bg-zinc-50 shadow-sm group ${isInteractive ? 'cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:outline-none' : 'pointer-events-none'
          }`}
      >
        <Image
          src={cert.image}
          alt={cert.title}
          fill
          sizes="(max-width: 768px) 100vw, 450px"
          className="object-cover md:object-contain group-hover:scale-102 transition-transform duration-300"
        />

        {/* Hover Inspect Pill */}
        {isInteractive && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/25 backdrop-blur-[1px] transition-opacity">
            <span className="px-3.5 py-1.5 rounded-full bg-white/95 text-zinc-900 text-xs font-semibold flex items-center gap-1.5 shadow-lg">
              <Eye className="w-3.5 h-3.5 text-indigo-600" />
              <span>{isAr ? 'تكبير الشهادة الأصلية' : 'Inspect Certificate'}</span>
            </span>
          </div>
        )}

        <div className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-white/90 backdrop-blur-xs border border-zinc-200/80 shadow-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
        </div>
      </div>

      {/* Bottom Hint */}
      <div className="pt-2 flex items-center justify-between text-[11px] text-zinc-600 font-medium">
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
  const qr = CERT_QR[cert.id];

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="h-full flex flex-col justify-between p-5 sm:p-6 bg-white relative overflow-hidden select-none">
      {/* Gutter curve shadow towards spine */}
      <div
        className={`hidden md:block absolute top-0 bottom-0 ${isAr
            ? 'right-0 bg-gradient-to-l from-black/8 to-transparent'
            : 'left-0 bg-gradient-to-r from-black/8 to-transparent'
          } w-8 pointer-events-none z-10`}
      />

      {/* Category & Title */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/50">
            {isAr ? cert.categoryLabel.ar : cert.categoryLabel.en}
          </span>
          {cert.highlight && (
            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/60">
              {isAr ? 'مميزة ★' : 'Featured ★'}
            </span>
          )}
        </div>

        <h3 className="text-base sm:text-lg font-bold text-zinc-900 leading-snug">
          {isAr ? cert.titleAr : cert.title}
        </h3>
      </div>

      {/* Syllabus / Description */}
      <div className="my-auto py-2">
        <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-100 text-xs text-zinc-800 leading-relaxed">
          {isAr ? cert.description.ar : cert.description.en}
        </div>
      </div>

      {/* Verification & Hours */}
      <div className="flex gap-2.5 items-stretch mb-3">
      <div className="space-y-2 flex-1 min-w-0">
        {cert.verificationCode ? (
          <div className="p-3 rounded-xl bg-indigo-50/40 border border-indigo-100/80 flex items-center justify-between text-xs">
            <div className="min-w-0 pr-2">
              <span className="text-zinc-600 block text-[10px] font-semibold">{dict.certificates.verifyCode}</span>
              <span className="font-mono text-zinc-900 font-bold truncate block mt-0.5 text-xs">{cert.verificationCode}</span>
            </div>
            {isInteractive && (
              <button
                type="button"
                onClick={() => handleCopyCode(cert.verificationCode!)}
                className="p-1.5 rounded-lg bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-700 transition-colors cursor-pointer shadow-2xs shrink-0"
                title="Copy Code"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-zinc-700" />}
              </button>
            )}
          </div>
        ) : (
          <div className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-100 text-xs text-zinc-800 flex items-center gap-2 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="truncate">{cert.verificationType}</span>
          </div>
        )}

        {cert.hours && (
          <div className="flex items-center gap-2 text-xs text-zinc-800 font-medium px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-100">
            <Clock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>{isAr ? cert.hoursAr : cert.hours}</span>
          </div>
        )}
      </div>

        {cert.verifyUrl && qr && (
          <a
            href={cert.verifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={isInteractive ? 0 : -1}
            aria-label={isAr ? 'تحقق من الشهادة عبر الإنترنت' : 'Verify this certificate online'}
            title={cert.verifyUrl}
            className="shrink-0 w-[88px] rounded-xl p-1.5 flex flex-col items-center justify-center gap-1 transition-transform hover:scale-[1.03]"
            style={{ backgroundColor: '#ffffff' }}
          >
            <svg
              viewBox={`0 0 ${qr.size} ${qr.size}`}
              className="w-full h-auto"
              shapeRendering="crispEdges"
              role="img"
              aria-hidden="true"
            >
              <path d={qr.path} fill="#0f172a" />
            </svg>
            <span className="text-[9px] font-bold leading-none" style={{ color: '#334155' }}>
              {isAr ? 'امسح للتحقق' : 'Scan to verify'}
            </span>
          </a>
        )}
      </div>

      {/* Page Turning Navigation Buttons */}
      <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={!isInteractive || isFlipping}
          onClick={onFlipPrev}
          className="px-3 py-2 rounded-xl whitespace-nowrap bg-zinc-100 hover:bg-zinc-200 active:scale-95 text-zinc-800 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
        >
          <ChevronRight className={`w-3.5 h-3.5 ${isAr ? '' : 'rotate-180'}`} />
          <span className="lg:hidden">{isAr ? 'السابقة' : 'Prev'}</span>
          <span className="hidden lg:inline">{isAr ? 'الصفحة السابقة' : 'Prev Page'}</span>
        </button>

        <span className="text-xs font-mono font-bold text-zinc-800 px-1 whitespace-nowrap">
          {pageNum + 1} / {totalPages}
        </span>

        <button
          type="button"
          disabled={!isInteractive || isFlipping}
          onClick={onFlipNext}
          className="px-3 py-2 rounded-xl whitespace-nowrap bg-zinc-900 hover:bg-zinc-800 active:scale-95 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs disabled:opacity-50"
        >
          <span className="lg:hidden">{isAr ? 'التالية' : 'Next'}</span>
          <span className="hidden lg:inline">{isAr ? 'الصفحة التالية' : 'Next Page'}</span>
          <ChevronLeft className={`w-3.5 h-3.5 ${isAr ? '' : 'rotate-180'}`} />
        </button>
      </div>
    </div>
  );
};

/* ---------- Inner cover (first spread of the book) ---------- */

const GOLD = '#d9b86a';
const INK = '#f3efe4';
const MUTED = '#a9b2d6';

export const CoverLeftPage: React.FC<{ isAr: boolean }> = ({ isAr }) => (
  <div
    className="h-full flex flex-col items-center justify-center p-6 relative overflow-hidden select-none"
    style={{ background: 'linear-gradient(160deg,#141c42 0%,#0b1130 100%)' }}
  >
    <div className="absolute inset-3 rounded-xl pointer-events-none" style={{ border: `1px solid ${GOLD}55` }} />
    <div className="absolute inset-5 rounded-lg pointer-events-none" style={{ border: `1px solid ${GOLD}22` }} />
    <svg viewBox="0 0 240 240" className="w-44 sm:w-52 md:w-56 h-auto relative" aria-hidden="true">
      <defs>
        <path id="seal-ring" d="M120,120 m-92,0 a92,92 0 1,1 184,0 a92,92 0 1,1 -184,0" />
        <linearGradient id="seal-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2dd9a" />
          <stop offset="1" stopColor="#b8913a" />
        </linearGradient>
      </defs>
      <circle cx="120" cy="120" r="112" fill="none" stroke="url(#seal-gold)" strokeWidth="2" />
      <circle cx="120" cy="120" r="106" fill="none" stroke={GOLD} strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 4" />
      <circle cx="120" cy="120" r="70" fill="none" stroke="url(#seal-gold)" strokeWidth="1.5" />
      <text direction="ltr" style={{ unicodeBidi: "bidi-override" }} fill={GOLD} fontSize="13" fontWeight="700" letterSpacing="4.2" fontFamily="Georgia, serif">
        <textPath href="#seal-ring" startOffset="0">
          ACCREDITED • VERIFIED • CREDENTIALS • ACCREDITED • VERIFIED •
        </textPath>
      </text>
      <image href="/logo-hb.webp" x="62" y="62" width="116" height="116" clipPath="circle(58px at 58px 58px)" style={{ clipPath: 'circle(50% at 50% 50%)' }} />
    </svg>
    <span className="mt-4 text-[11px] tracking-[0.3em] font-semibold" style={{ color: GOLD }}>
      {isAr ? 'سجل الاعتمادات' : 'REGISTER OF CREDENTIALS'}
    </span>
  </div>
);

export const CoverRightPage: React.FC<{
  isAr: boolean;
  count: number;
  isInteractive?: boolean;
  onOpen: () => void;
}> = ({ isAr, count, isInteractive = true, onOpen }) => (
  <div
    className="h-full flex flex-col items-center justify-center text-center gap-4 p-6 sm:p-8 relative overflow-hidden select-none"
    style={{ background: 'linear-gradient(200deg,#141c42 0%,#0b1130 100%)' }}
  >
    <div className="absolute inset-3 rounded-xl pointer-events-none" style={{ border: `1px solid ${GOLD}55` }} />
    <div className="absolute inset-5 rounded-lg pointer-events-none" style={{ border: `1px solid ${GOLD}22` }} />

    <span className="text-[11px] tracking-[0.32em] font-semibold relative" style={{ color: MUTED }}>
      {isAr ? 'ملف الشهادات' : 'THE CREDENTIALS OF'}
    </span>
    <h3
      className="relative text-3xl sm:text-4xl leading-tight"
      style={{ color: INK, fontFamily: isAr ? undefined : 'Georgia, "Times New Roman", serif', fontWeight: 700 }}
    >
      {isAr ? 'المهندسة هديل عماد بارود' : 'Eng. Hadeel Emad Baroud'}
    </h3>
    <div className="flex items-center gap-2 relative" aria-hidden="true">
      <span className="h-px w-12" style={{ backgroundColor: `${GOLD}99` }} />
      <span className="w-1.5 h-1.5 rotate-45" style={{ backgroundColor: GOLD }} />
      <span className="h-px w-12" style={{ backgroundColor: `${GOLD}99` }} />
    </div>
    <p
      className="relative text-lg sm:text-xl"
      style={{ color: GOLD, fontFamily: isAr ? undefined : 'Georgia, "Times New Roman", serif', fontStyle: isAr ? 'normal' : 'italic' }}
    >
      {isAr ? 'الشهادات المعتمدة' : 'Accredited Credentials'}
    </p>
    <p className="relative text-xs leading-relaxed max-w-[260px]" style={{ color: MUTED }}>
      {isAr
        ? `${count} شهادة وأكثر من 320 ساعة تدريب في المعمارية والذكاء الاصطناعي والتطوير المتكامل.`
        : `${count} credentials and 320+ training hours across architecture, AI and full-stack engineering.`}
    </p>

    <div
      className="relative mt-1 px-4 py-1.5 text-[10px] font-bold tracking-[0.25em] rounded-md"
      style={{ color: GOLD, border: `1.5px dashed ${GOLD}`, transform: 'rotate(-6deg)' }}
      aria-hidden="true"
    >
      {isAr ? '✓ موثّق' : '✓ VERIFIED'}
    </div>

    <button
      type="button"
      disabled={!isInteractive}
      onClick={onOpen}
      className="relative mt-1 px-4 py-2 rounded-xl whitespace-nowrap text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
      style={{ backgroundColor: GOLD, color: '#1a1530' }}
    >
      <span>{isAr ? 'افتح الصفحة الأولى' : 'Open the first page'}</span>
      <ChevronLeft className={`w-3.5 h-3.5 ${isAr ? '' : 'rotate-180'}`} />
    </button>
  </div>
);

/* ---------- Page switchers (cover = page 0, certificates follow) ---------- */

export const BookLeft: React.FC<{
  certs: CertificateItem[];
  idx: number;
  isAr: boolean;
  isInteractive?: boolean;
  onInspect?: (cert: CertificateItem) => void;
}> = ({ certs, idx, isAr, isInteractive = true, onInspect }) => {
  const cert = certs[idx - 1];
  return idx === 0 || !cert ? (
    <CoverLeftPage isAr={isAr} />
  ) : (
    <DocPage
      cert={cert}
      pageNum={idx - 1}
      totalPages={certs.length}
      isAr={isAr}
      isInteractive={isInteractive}
      onInspect={onInspect}
    />
  );
};

export const BookRight: React.FC<{
  certs: CertificateItem[];
  idx: number;
  isAr: boolean;
  dict: Dictionary;
  isInteractive?: boolean;
  isFlipping?: boolean;
  onFlipPrev: () => void;
  onFlipNext: () => void;
}> = ({ certs, idx, isAr, dict, isInteractive = true, isFlipping = false, onFlipPrev, onFlipNext }) => {
  const cert = certs[idx - 1];
  return idx === 0 || !cert ? (
    <CoverRightPage isAr={isAr} count={certs.length} isInteractive={isInteractive && !isFlipping} onOpen={onFlipNext} />
  ) : (
    <DetailsPage
      cert={cert}
      pageNum={idx - 1}
      totalPages={certs.length}
      isAr={isAr}
      dict={dict}
      isInteractive={isInteractive}
      isFlipping={isFlipping}
      onFlipPrev={onFlipPrev}
      onFlipNext={onFlipNext}
    />
  );
};
