'use client';

import React from 'react';
import { CheckCircle2, AlertCircle, ExternalLink, Award } from 'lucide-react';
import type { JobFitPayload } from './types';

interface AgentJobMatchCardProps {
  report: JobFitPayload;
  labels: {
    matchedSkills: string;
    gaps: string;
    supportingProjects: string;
    relevantCerts: string;
    matchScore: string;
  };
}

export const AgentJobMatchCard: React.FC<AgentJobMatchCardProps> = ({ report, labels }) => {
  if (report.matched.length === 0 && report.gaps.length === 0) return null;

  return (
    <div className="my-2.5 overflow-hidden rounded-2xl border border-[var(--agent-border)] bg-[var(--agent-surface)] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--agent-border)]">
        <p className="text-[13px] text-[var(--agent-ink-secondary)] leading-snug max-w-[82%]">
          {report.summary}
        </p>
        {report.coveragePercent !== null && (
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] text-[var(--agent-ink-muted)]">{labels.matchScore}</span>
            <span className="font-mono text-sm font-bold px-2.5 py-1 rounded-full bg-[var(--agent-accent-soft)] text-[var(--agent-accent-ink)]">
              {report.coveragePercent}%
            </span>
          </div>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <h5 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--agent-live)]">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {labels.matchedSkills} ({report.matched.length})
            </span>
          </h5>
          <ul className="space-y-2">
            {report.matched.map(item => (
              <li
                key={item.requirement}
                className="rounded-xl bg-[var(--agent-surface-subtle)] p-2.5 text-xs"
              >
                <div className="font-bold text-[var(--agent-ink)]">{item.requirement}</div>
                <div className="text-[var(--agent-ink-muted)] mt-0.5 leading-relaxed">
                  {item.evidence}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <h5 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--agent-accent-ink)]">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {labels.gaps} ({report.gaps.length})
            </span>
          </h5>
          {report.gaps.length === 0 ? (
            <p className="text-xs text-[var(--agent-ink-muted)] rounded-xl border border-dashed border-[var(--agent-border)] p-3">
              —
            </p>
          ) : (
            <ul className="space-y-2">
              {report.gaps.map(gap => (
                <li
                  key={gap}
                  className="rounded-xl border border-[var(--agent-border)] p-2.5 text-xs text-[var(--agent-ink-secondary)] leading-relaxed"
                >
                  {gap}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {(report.supportingProjects.length > 0 || report.relevantCertificates.length > 0) && (
        <div className="pt-2 border-t border-[var(--agent-border)] flex flex-wrap gap-3 text-xs">
          {report.supportingProjects.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[var(--agent-ink-muted)] font-semibold">
                {labels.supportingProjects}:
              </span>
              {report.supportingProjects.map(proj => (
                <a
                  key={proj.id}
                  href={proj.liveUrl || '#projects'}
                  target={proj.liveUrl ? '_blank' : undefined}
                  rel={proj.liveUrl ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--agent-chip)] px-2.5 py-1 font-medium text-[var(--agent-ink)] hover:opacity-85 transition-opacity"
                >
                  <span>{proj.title}</span>
                  {proj.liveUrl && <ExternalLink className="w-3 h-3" aria-hidden="true" />}
                </a>
              ))}
            </div>
          )}

          {report.relevantCertificates.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[var(--agent-ink-muted)] font-semibold">
                {labels.relevantCerts}:
              </span>
              {report.relevantCertificates.map(cert => (
                <span
                  key={cert.id}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--agent-accent-soft)] px-2.5 py-1 text-[var(--agent-accent-ink)]"
                >
                  <Award className="w-3 h-3" aria-hidden="true" />
                  <span>{cert.title}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
