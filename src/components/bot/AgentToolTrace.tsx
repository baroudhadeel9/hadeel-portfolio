'use client';

import React, { useState } from 'react';
import { Check, ChevronDown, Sparkles } from 'lucide-react';

interface AgentToolTraceProps {
  steps: string[];
  isAr: boolean;
}

/**
 * Compact collapsible trace showing which verified sources or tools
 * the AI agent consulted to compose its answer.
 */
export const AgentToolTrace: React.FC<AgentToolTraceProps> = ({ steps, isAr }) => {
  const [expanded, setExpanded] = useState(false);

  if (steps.length === 0) return null;

  return (
    <div className="mb-2.5">
      <button
        type="button"
        onClick={() => setExpanded(prev => !prev)}
        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-canvas hover:bg-accent-soft/70 border border-border-hairline text-[10px] font-mono text-ink-muted hover:text-accent-ink transition-colors cursor-pointer"
        aria-expanded={expanded}
      >
        <Sparkles className="w-2.5 h-2.5 text-live shrink-0" aria-hidden="true" />
        <span>
          {isAr
            ? `${steps.length} خطوات تحقق`
            : `${steps.length} agent step${steps.length === 1 ? '' : 's'}`}
        </span>
        <ChevronDown
          className={`w-3 h-3 transition-transform ${expanded ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {expanded && (
        <ul className="mt-1.5 ps-2 space-y-1 border-s-2 border-accent-border">
          {steps.map((step, idx) => (
            <li
              key={idx}
              className="flex items-center gap-1.5 text-[10px] text-ink-secondary font-sans"
            >
              <Check className="w-2.5 h-2.5 text-live shrink-0" aria-hidden="true" />
              <span>{step}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
