'use client';

import React from 'react';
import {
  Search,
  FolderKanban,
  BriefcaseBusiness,
  Mail,
  BookmarkPlus,
  Loader2,
  Check,
  ExternalLink,
} from 'lucide-react';
import type { Dictionary } from '@/types/dictionary';
import { AgentProjectCard } from './AgentProjectCard';
import { AgentJobMatchCard } from './AgentJobMatchCard';
import type { ContactToolPayload, JobFitPayload, ProjectCardPayload } from './types';

interface ToolPartData {
  type: string;
  state?: string;
  output?: unknown;
}

interface AgentToolPartProps {
  part: ToolPartData;
  isAr: boolean;
  labels: Dictionary['agent'];
}

export const AgentToolPart: React.FC<AgentToolPartProps> = ({ part, isAr, labels }) => {
  const toolName = part.type.replace(/^tool-/, '');
  const isDone = part.state === 'output-available';
  const isError = part.state === 'output-error';

  const metaByTool: Record<string, { label: string; icon: React.ReactNode }> = {
    searchKnowledgeBase: {
      label: labels.searchingTool,
      icon: <Search className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    getProjectDetails: {
      label: labels.projectTool,
      icon: <FolderKanban className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    matchJobRequirements: {
      label: labels.jobMatchTool,
      icon: <BriefcaseBusiness className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    getContactAndCV: {
      label: labels.contactTool,
      icon: <Mail className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    logKnowledgeGap: {
      label: labels.gapTool,
      icon: <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />,
    },
  };

  const meta = metaByTool[toolName] ?? {
    label: toolName,
    icon: <Search className="w-3.5 h-3.5" aria-hidden="true" />,
  };

  const output = part.output as Record<string, unknown> | undefined;

  return (
    <div className="my-1.5">
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--agent-border)] bg-[var(--agent-surface-subtle)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--agent-ink-muted)]">
        {isDone ? (
          <Check className="w-3.5 h-3.5 text-[var(--agent-live)] shrink-0" aria-hidden="true" />
        ) : isError ? (
          <span className="w-2 h-2 rounded-full bg-[#b4233c] shrink-0" aria-hidden="true" />
        ) : (
          <Loader2
            className="w-3.5 h-3.5 animate-spin text-[var(--agent-accent)] shrink-0"
            aria-hidden="true"
          />
        )}
        <span className="text-[var(--agent-accent-ink)] shrink-0">{meta.icon}</span>
        <span>{meta.label}</span>
      </div>

      {isDone && toolName === 'getProjectDetails' && output?.found === true && output.project ? (
        <AgentProjectCard
          project={output.project as ProjectCardPayload}
          isAr={isAr}
          liveLabel={labels.livePreview}
          codeLabel={labels.sourceCode}
        />
      ) : null}

      {isDone && toolName === 'matchJobRequirements' && output ? (
        <AgentJobMatchCard
          report={output as unknown as JobFitPayload}
          labels={{
            matchedSkills: labels.matchedSkills,
            gaps: labels.gaps,
            supportingProjects: labels.supportingProjects,
            relevantCerts: labels.relevantCerts,
            matchScore: labels.matchScore,
          }}
        />
      ) : null}

      {isDone && toolName === 'getContactAndCV' && output?.whatsappUrl ? (
        <div className="my-2 flex flex-wrap gap-2">
          <a
            href={(output as unknown as ContactToolPayload).whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5e7a2c] hover:bg-[#4f6724] text-[#fffcf9] px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{labels.whatsappCta}</span>
          </a>
          <a
            href={`mailto:${(output as unknown as ContactToolPayload).email}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--agent-border-strong)] bg-[var(--agent-surface)] hover:bg-[var(--agent-surface-subtle)] text-[var(--agent-ink)] px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span dir="ltr">{(output as unknown as ContactToolPayload).email}</span>
          </a>
          {(output as unknown as ContactToolPayload).cvAvailable &&
          (output as unknown as ContactToolPayload).cvUrl ? (
            <a
              href={(output as unknown as ContactToolPayload).cvUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--agent-accent-soft)] text-[var(--agent-accent-ink)] px-3.5 py-2 text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CV (PDF)</span>
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
