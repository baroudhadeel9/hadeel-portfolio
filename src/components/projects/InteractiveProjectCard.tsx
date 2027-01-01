'use client';

import React from 'react';
import Image from 'next/image';
import { Code2, ExternalLink, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { GithubIcon } from '@/components/common/SocialIcons';
import { SparkleStar } from '@/components/common/BrandMonogram';
import { SpotlightCard } from '@/components/common/SpotlightCard';
import type { ProjectItem, Dictionary } from '@/types';

interface InteractiveProjectCardProps {
  proj: ProjectItem;
  index: number;
  isAr: boolean;
  domain: string;
  dict: Dictionary;
}

const IMAGE_ART_DIRECTION: Record<string, { imgClass: string; wrapperClass?: string }> = {
  'coach-space': {
    imgClass: 'object-[center_20%] contrast-[1.03]',
  },
  'eduhub-gaza': {
    imgClass: 'object-[center_78%] brightness-[0.98] contrast-[1.06] saturate-[1.04]',
  },
  'todo-app': {
    imgClass: 'object-top contrast-[1.02]',
    wrapperClass: 'scale-[1.04] origin-left',
  },
};

export const InteractiveProjectCard: React.FC<InteractiveProjectCardProps> = ({
  proj,
  index,
  isAr,
  domain,
  dict,
}) => {
  const indexLabel = String(index + 1).padStart(2, '0');
  const artDir = IMAGE_ART_DIRECTION[proj.id] ?? { imgClass: 'object-top' };
  const targetUrl = proj.liveUrl || proj.githubUrl;

  return (
    <SpotlightCard className="group h-full w-full rounded-[1.75rem] border border-border-hairline bg-surface hover:border-accent/40 shadow-[0_14px_36px_-20px_rgba(35,24,41,0.13)] hover:shadow-[0_24px_52px_-18px_rgba(95,60,94,0.22)] transition-all duration-300 hover:-translate-y-1">
      {/* Full-Bleed Architectural Media Showcase */}
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-surface-subtle border-b border-border-hairline">
        {proj.image && targetUrl ? (
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={isAr ? `فتح مشروع ${proj.titleAr}` : `Open ${proj.title}`}
            className="absolute inset-0 w-full h-full cursor-pointer text-start group/img block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
          >
            <div className={`absolute inset-0 ${artDir.wrapperClass ?? ''}`}>
              <Image
                src={proj.image}
                alt={proj.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 400px"
                className={`object-cover ${artDir.imgClass} transition-transform duration-500 ease-out group-hover/img:scale-[1.05]`}
              />
            </div>

            {/* Cohesive Editorial Warmth & Edge Scrim */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-ink/50 via-ink/5 to-ink/15 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-canvas/15 mix-blend-multiply pointer-events-none"
            />
          </a>
        ) : proj.image ? (
          <div className="absolute inset-0 w-full h-full">
            <div className={`absolute inset-0 ${artDir.wrapperClass ?? ''}`}>
              <Image
                src={proj.image}
                alt={proj.title}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 400px"
                className={`object-cover ${artDir.imgClass}`}
              />
            </div>
          </div>
        ) : null}

        {/* Top-Start Numbered Editorial Index Badge (non-nested) */}
        <span className="pointer-events-none absolute top-3 start-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/95 backdrop-blur-sm text-canvas border border-canvas/20 shadow-sm font-mono text-[11px] font-bold tracking-wider">
          <SparkleStar className="w-2.5 h-2.5 shrink-0" />
          <span>{indexLabel}</span>
        </span>

        {/* Top-End Live Production Badge (sibling link, zero nesting) */}
        {proj.liveUrl && (
          <a
            href={proj.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute top-3 end-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold font-mono tracking-wide bg-surface/95 backdrop-blur-sm text-ink border border-lime-border hover:bg-lime-soft transition-colors shadow-sm"
            title={isAr ? 'المشروع متاح ويعمل مباشرة' : 'Live Production'}
          >
            <span className="relative flex w-2 h-2 shrink-0" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-live opacity-60" />
              <span className="relative inline-flex rounded-full w-2 h-2 bg-live" />
            </span>
            <span>LIVE</span>
          </a>
        )}

        {/* Bottom-Start Clickable Domain Pill (sibling link, zero nesting) */}
        {domain &&
          (proj.liveUrl ? (
            <a
              href={proj.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              aria-label={isAr ? `فتح ${domain} في نافذة جديدة` : `Open ${domain} in a new tab`}
              className="absolute bottom-3 start-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-ink/85 hover:bg-accent backdrop-blur-sm border border-canvas/20 text-[11px] font-mono font-medium text-canvas shadow-xs max-w-[85%] transition-colors"
            >
              <span className="truncate">{domain}</span>
              <ExternalLink className="w-3 h-3 shrink-0 opacity-85" aria-hidden="true" />
            </a>
          ) : (
            <span
              dir="ltr"
              className="pointer-events-none absolute bottom-3 start-3 z-10 px-2.5 py-1 rounded-lg bg-ink/80 backdrop-blur-sm border border-canvas/15 text-[11px] font-mono font-medium text-canvas shadow-xs max-w-[85%] truncate"
            >
              {domain}
            </span>
          ))}
      </div>

      {/* Synchronized Equal-Rhythm Card Body */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3.5 flex-1 flex flex-col">
          {/* Single-Line Category Label (Locked Height) */}
          <div className="flex items-center gap-2 min-h-[1.75rem]">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-accent-ink bg-accent-soft border border-accent-border inline-flex items-center gap-1.5 font-sans max-w-full truncate">
              <Code2 className="w-3 h-3 text-accent shrink-0" aria-hidden="true" />
              <span className="truncate">{isAr ? proj.categoryAr : proj.category}</span>
            </span>
          </div>

          {/* Full Unclipped Title (Direct link to live project) */}
          {targetUrl ? (
            <a
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={isAr ? `فتح مشروع ${proj.titleAr}` : `Open ${proj.title}`}
              className="w-full text-start flex items-start justify-between gap-2 group/title cursor-pointer min-h-[3.5rem]"
            >
              <h3 className="text-lg sm:text-[1.2rem] font-bold text-ink group-hover/title:text-accent transition-colors font-display leading-snug break-words">
                {isAr ? proj.titleAr : proj.title}
              </h3>
              <ArrowUpRight
                className="w-4 h-4 text-ink-muted group-hover/title:text-accent group-hover/title:translate-x-0.5 group-hover/title:-translate-y-0.5 transition-transform shrink-0 mt-1"
                aria-hidden="true"
              />
            </a>
          ) : (
            <div className="w-full text-start flex items-start justify-between gap-2 min-h-[3.5rem]">
              <h3 className="text-lg sm:text-[1.2rem] font-bold text-ink font-display leading-snug break-words">
                {isAr ? proj.titleAr : proj.title}
              </h3>
            </div>
          )}

          {/* Concise Tagline (Locked 3-Line Height) */}
          <p className="text-xs sm:text-[0.875rem] text-ink-secondary leading-[1.5rem] font-sans line-clamp-3 min-h-[4.5rem]">
            {isAr ? proj.tagline.ar : proj.tagline.en}
          </p>

          {/* Scannable Top 2 Architectural Highlights (Top-aligned divider across row) */}
          <div className="pt-3.5 border-t border-border-hairline space-y-2.5 min-h-[5.25rem] flex-1">
            {proj.features.slice(0, 2).map((feat, fIdx) => (
              <div key={fIdx} className="flex items-start gap-2 text-xs text-ink-secondary">
                <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                <span className="font-sans leading-snug font-medium text-ink line-clamp-2">
                  {isAr ? feat.title.ar : feat.title.en}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Actions Footer (Flush Horizontal Alignment) */}
        <div className="pt-4 border-t border-border-hairline shrink-0">
          <div className="flex items-center gap-2 font-sans">
            {proj.liveUrl && (
              <a
                href={proj.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={
                  isAr
                    ? `زيارة الموقع الحي لمشروع ${proj.titleAr}`
                    : `Visit live site for ${proj.title}`
                }
                className="min-h-[44px] flex-1 px-4 py-2.5 rounded-xl text-xs font-semibold text-canvas bg-accent hover:bg-accent-hover transition-colors inline-flex items-center justify-center gap-2 active:scale-[0.99] shadow-2xs"
              >
                <span className="truncate">{dict.projects.visitLive}</span>
                <ExternalLink className="w-3.5 h-3.5 text-lime shrink-0" aria-hidden="true" />
              </a>
            )}

            {proj.githubUrl && (
              <a
                href={proj.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="GitHub"
                aria-label={
                  isAr
                    ? `مستودع جيت هاب لمشروع ${proj.titleAr}`
                    : `GitHub repository for ${proj.title}`
                }
                className="w-11 h-11 rounded-xl bg-canvas hover:bg-accent-soft border border-border-hairline hover:border-accent-border text-ink-secondary hover:text-accent-ink flex items-center justify-center transition-colors shrink-0"
              >
                <GithubIcon className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
};
