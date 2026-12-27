'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import {
  X,
  ExternalLink,
  Layers,
  CheckCircle2,
  AlertCircle,
  Code2,
} from 'lucide-react';
import { GithubIcon } from '@/components/common/SocialIcons';
import type { ProjectItem, Dictionary } from '@/types';
import { useModalFocus } from '@/hooks/useModalFocus';

interface ProjectCaseStudyModalProps {
  project: ProjectItem | null;
  isAr: boolean;
  domain: string;
  dict: Dictionary;
  onClose: () => void;
}

export const ProjectCaseStudyModal: React.FC<ProjectCaseStudyModalProps> = ({
  project,
  isAr,
  domain,
  dict,
  onClose,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(Boolean(project), onClose, modalRef);

  if (!project) return null;

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/65 backdrop-blur-sm modal-backdrop-enter"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-surface rounded-3xl border border-border-hairline shadow-[var(--shadow-modal)] overflow-hidden max-h-[90vh] flex flex-col modal-panel-enter text-ink focus:outline-none"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-border-hairline bg-canvas flex items-start justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent-soft text-accent-ink border border-accent-border font-sans">
                <Code2 className="w-3 h-3 text-accent shrink-0" aria-hidden="true" />
                <span>{isAr ? project.categoryAr : project.category}</span>
              </span>

              {project.liveUrl && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-lime-soft text-ink border border-lime-border">
                  <span className="w-1.5 h-1.5 rounded-full bg-live" aria-hidden="true" />
                  <span>LIVE</span>
                </span>
              )}

              {domain &&
                (project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="inline-flex items-center gap-1 text-xs font-mono text-accent-ink hover:text-accent underline underline-offset-2 truncate"
                  >
                    <span>{domain}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-xs font-mono text-ink-muted truncate" dir="ltr">
                    {domain}
                  </span>
                ))}
            </div>

            <h3
              id="project-modal-title"
              className="text-xl sm:text-2xl font-extrabold text-ink font-display leading-snug"
            >
              {isAr ? project.titleAr : project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق تفاصيل المشروع' : 'Close project details'}
            className="w-11 h-11 rounded-xl bg-surface-subtle hover:bg-accent-soft text-ink-secondary hover:text-accent-ink transition-colors cursor-pointer flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Case Study Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 font-sans">
          {/* Preview Banner */}
          {project.image && (
            <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-border-hairline bg-surface-subtle shadow-xs">
              <Image
                src={project.image}
                alt={project.title}
                fill
                sizes="(max-width: 768px) 100vw, 760px"
                className="object-cover object-top"
              />
            </div>
          )}

          {/* Overview Tagline */}
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
            {isAr ? project.tagline.ar : project.tagline.en}
          </p>

          {/* Problem & Objective */}
          <div className="p-4 sm:p-5 rounded-2xl bg-canvas border border-border-hairline space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-ink uppercase tracking-wide">
              <AlertCircle className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              <span>{dict.projects.challenges}</span>
            </div>
            <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
              {isAr ? project.challenges.ar : project.challenges.en}
            </p>
          </div>

          {/* All Engineered Features */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-ink uppercase tracking-wide">
              <Layers className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              <span>{dict.projects.archHighlights}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.features.map((feat, fIdx) => (
                <div
                  key={fIdx}
                  className="p-4 rounded-2xl bg-surface border border-border-hairline space-y-1.5"
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle2
                      className="w-4 h-4 text-live shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <h4 className="text-xs sm:text-sm font-bold text-ink leading-snug font-display">
                      {isAr ? feat.title.ar : feat.title.en}
                    </h4>
                  </div>
                  <p className="text-xs text-ink-secondary leading-relaxed ps-6">
                    {isAr ? feat.desc.ar : feat.desc.en}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Complete Technology Stack */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-ink-muted uppercase tracking-wide">
              {isAr ? 'التقنيات والأدوات المستخدمة:' : 'Full Technology Stack:'}
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.tech.map((t, tIdx) => (
                <span
                  key={tIdx}
                  className="px-3 py-1 rounded-lg text-xs font-medium text-ink-secondary bg-surface-subtle border border-border-hairline font-mono"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-border-hairline bg-canvas flex flex-wrap items-center justify-between gap-3 font-sans">
          <div className="flex flex-wrap items-center gap-2.5">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-lime hover:bg-lime-hover text-ink text-xs sm:text-sm font-bold transition-colors inline-flex items-center gap-2 shadow-xs"
              >
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{dict.projects.visitPlatform}</span>
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-surface hover:bg-surface-subtle border border-border-hairline text-ink text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2"
              >
                <GithubIcon className="w-4 h-4 text-ink-secondary" />
                <span>{isAr ? 'الشيفرة المصدرية' : 'Source Code'}</span>
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-surface-subtle hover:bg-accent-soft border border-border-hairline text-ink text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            {isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
