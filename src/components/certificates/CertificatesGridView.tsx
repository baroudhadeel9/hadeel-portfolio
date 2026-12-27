'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Eye, Star, ShieldCheck } from 'lucide-react';
import type { CertificateItem } from '@/types';

interface FilterTab {
  key: string;
  label: string;
  count: number;
}

interface CertificatesGridViewProps {
  filteredCerts: CertificateItem[];
  filterTabs: FilterTab[];
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  isAr: boolean;
  onInspect: (cert: CertificateItem) => void;
}

export const CertificatesGridView: React.FC<CertificatesGridViewProps> = ({
  filteredCerts,
  filterTabs,
  activeCategory,
  setActiveCategory,
  isAr,
  onInspect,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Category Filter Pills with Dynamic Counts */}
      <div className="flex flex-wrap items-center justify-center gap-2 font-sans">
        {filterTabs.map((tab) => {
          const isActive = activeCategory === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveCategory(tab.key)}
              className={`min-h-[40px] sm:min-h-[44px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                isActive
                  ? 'bg-accent text-white shadow-xs'
                  : 'bg-surface text-ink-secondary border border-border-hairline hover:bg-surface-subtle'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[11px] font-mono ${
                  isActive ? 'bg-white/15 text-white' : 'bg-surface-subtle text-ink-muted'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {filteredCerts.map((cert, cIdx) => (
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: (cIdx % 6) * 0.06 }}
            className="h-full rounded-[1.75rem] bg-surface border border-border-hairline shadow-[0_14px_34px_-22px_rgba(35,24,41,0.14)] hover:border-accent/40 hover:shadow-[0_22px_48px_-20px_rgba(95,60,94,0.22)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between overflow-hidden group"
          >
            <button
              type="button"
              aria-label={isAr ? `تكبير شهادة ${cert.titleAr}` : `Inspect ${cert.title} certificate`}
              onClick={() => onInspect(cert)}
              className="relative aspect-[16/11] w-full bg-surface-subtle border-b border-border-hairline cursor-pointer overflow-hidden text-start"
            >
              <Image
                src={cert.image}
                alt={cert.title}
                fill
                sizes="(max-width: 768px) 100vw, 350px"
                className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              {cert.highlight && (
                <span className="absolute top-2.5 start-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-lime-soft/95 backdrop-blur-sm border border-lime-border text-[11px] font-bold text-ink shadow-xs font-sans">
                  <Star className="w-3 h-3 fill-live text-live" aria-hidden="true" />
                  <span>{isAr ? 'مميزة' : 'Featured'}</span>
                </span>
              )}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-ink/35 backdrop-blur-[1px] transition-opacity">
                <span className="px-3.5 py-1.5 rounded-full bg-surface text-ink text-xs font-bold flex items-center gap-1.5 shadow-md font-sans">
                  <Eye className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                  <span>{isAr ? 'معاينة' : 'Inspect'}</span>
                </span>
              </div>
            </button>

            <div className="p-5 flex flex-col justify-between flex-1 space-y-3">
              <div className="space-y-1.5 min-h-[3.75rem]">
                <span className="text-[11px] font-semibold text-accent-ink block font-sans">
                  {isAr ? cert.categoryLabel.ar : cert.categoryLabel.en}
                </span>
                <h3 className="text-sm font-bold text-ink line-clamp-2 font-display leading-snug">
                  {isAr ? cert.titleAr : cert.title}
                </h3>
              </div>

              <p className="text-xs text-ink-secondary line-clamp-2 min-h-[2.3rem] font-sans leading-relaxed">
                {isAr ? cert.description.ar : cert.description.en}
              </p>

              <div className="pt-3 border-t border-border-hairline flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <span className="text-ink-muted font-semibold font-sans block truncate">
                    {cert.issuer}
                  </span>
                  {cert.hours && (
                    <span className="text-[11px] font-mono text-ink font-semibold">
                      {isAr ? cert.hoursAr : cert.hours}
                    </span>
                  )}
                </div>

                {/* Persistent touch-friendly Verify + Inspect actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {cert.verifyUrl && (
                    <a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={isAr ? 'تحقق من الشهادة رسمياً' : 'Verify Credential'}
                      aria-label={
                        isAr
                          ? `التحقق الرسمي من شهادة ${cert.titleAr}`
                          : `Verify ${cert.title} officially`
                      }
                      className="w-9 h-9 rounded-lg bg-lime-soft hover:bg-lime/60 border border-lime-border text-ink flex items-center justify-center transition-colors shrink-0"
                    >
                      <ShieldCheck className="w-4 h-4 text-live" aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onInspect(cert)}
                    className="min-h-[36px] px-3 py-1 rounded-lg bg-surface-subtle hover:bg-accent-soft border border-border-hairline hover:border-accent-border text-ink hover:text-accent-ink text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 font-sans"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'تكبير' : 'Zoom'}</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};
