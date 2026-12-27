'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { X, ShieldCheck, ExternalLink } from 'lucide-react';
import { CertificateItem } from '@/lib/schemas';
import { useModalFocus } from '@/hooks/useModalFocus';

interface CertificateZoomModalProps {
  cert: CertificateItem | null;
  isAr: boolean;
  onClose: () => void;
}

export const CertificateZoomModal: React.FC<CertificateZoomModalProps> = ({
  cert,
  isAr,
  onClose,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(Boolean(cert), onClose, modalRef);

  if (!cert) return null;

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-zoom-title"
      className="fixed inset-0 z-50 bg-ink/80 backdrop-blur-xs flex items-center justify-center p-4 modal-backdrop-enter"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        onClick={e => e.stopPropagation()}
        className="relative max-w-4xl w-full bg-surface rounded-2xl overflow-hidden shadow-[var(--shadow-modal)] border border-border-hairline p-4 sm:p-5 modal-panel-enter focus:outline-none"
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-border-hairline">
          <div className="min-w-0">
            <h4
              id="cert-zoom-title"
              className="text-sm sm:text-base font-bold text-ink truncate font-display"
            >
              {isAr ? cert.titleAr : cert.title}
            </h4>
            <span className="text-xs text-ink-muted font-sans">{cert.issuer}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق نافذة الشهادة' : 'Close certificate preview'}
            className="w-11 h-11 rounded-xl bg-surface-subtle hover:bg-accent-soft text-ink-secondary hover:text-accent-ink transition-colors cursor-pointer flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 relative aspect-[16/11] w-full rounded-xl overflow-hidden border border-border-hairline bg-surface-subtle">
          <Image
            src={cert.image}
            alt={cert.title}
            fill
            sizes="(max-width: 1200px) 100vw, 1000px"
            className="object-contain"
          />
        </div>

        <div className="mt-3 pt-3 border-t border-border-hairline flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted font-sans">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink-secondary">
              <ShieldCheck className="w-4 h-4 text-live shrink-0" aria-hidden="true" />
              <span>{cert.verificationType}</span>
            </span>
            {cert.verificationCode && (
              <span className="font-mono text-ink font-semibold bg-canvas px-2 py-0.5 rounded-md border border-border-hairline">
                {cert.verificationCode}
              </span>
            )}
          </div>

          {cert.verifyUrl && (
            <a
              href={cert.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-4 py-2 rounded-xl bg-lime hover:bg-lime-hover text-ink text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-2xs shrink-0"
            >
              <span>{isAr ? 'تحقق من الشهادة رسمياً' : 'Verify Credential'}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
