'use client';

import React from 'react';
import Image from 'next/image';
import { ExternalLink, Code2 } from 'lucide-react';
import type { ProjectCardPayload } from './types';

interface AgentProjectCardProps {
  project: ProjectCardPayload;
  isAr: boolean;
  liveLabel: string;
  codeLabel: string;
}

export const AgentProjectCard: React.FC<AgentProjectCardProps> = ({
  project,
  isAr,
  liveLabel,
  codeLabel,
}) => {
  const title = isAr ? project.titleAr : project.title;
  const category = isAr ? project.categoryAr : project.category;
  const tagline = isAr ? project.tagline.ar : project.tagline.en;

  return (
    <article className="my-2.5 overflow-hidden rounded-2xl border border-[var(--agent-border)] bg-[var(--agent-surface)] shadow-sm">
      <div className="grid sm:grid-cols-[150px_1fr] gap-0">
        <div className="relative h-36 sm:h-full min-h-[124px] bg-[var(--agent-surface-subtle)] overflow-hidden">
          <Image
            src={project.image}
            alt={title}
            fill
            sizes="(max-width: 640px) 100vw, 150px"
            className="object-cover"
          />
        </div>
        <div className="p-4 flex flex-col justify-between gap-2.5 min-w-0">
          <div className="space-y-1">
            <span className="inline-block text-[11px] font-mono text-[var(--agent-accent-ink)] bg-[var(--agent-accent-soft)] px-2 py-0.5 rounded-full">
              {category}
            </span>
            <h4 className="font-display text-base font-bold text-[var(--agent-ink)]">{title}</h4>
            <p className="text-[12.5px] leading-relaxed text-[var(--agent-ink-secondary)] line-clamp-2">
              {tagline}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5" dir="ltr">
            {project.tech.slice(0, 5).map(t => (
              <span
                key={t}
                className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[var(--agent-chip)] text-[var(--agent-ink-secondary)]"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#5e7a2c] hover:bg-[#4f6724] text-[#fffcf9] px-3 py-1.5 text-xs font-semibold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{liveLabel}</span>
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--agent-border-strong)] bg-[var(--agent-surface)] hover:bg-[var(--agent-surface-subtle)] text-[var(--agent-ink)] px-3 py-1.5 text-xs font-semibold transition-colors"
              >
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{codeLabel}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
