'use client';

import React, { useRef } from 'react';
import { X, Code2, Copy, Check, Terminal, ExternalLink, CheckCircle2 } from 'lucide-react';
import { SkillDetail } from './types';
import { skillDetailsMap } from '@/data/skills/skillDetailsData';
import { useModalFocus } from '@/hooks/useModalFocus';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';

interface SkillInspectorModalProps {
  skill: SkillDetail | null;
  onClose: () => void;
  isAr: boolean;
}

export const SkillInspectorModal: React.FC<SkillInspectorModalProps> = ({
  skill: baseSkill,
  onClose,
  isAr,
}) => {
  const { isCopied, copy } = useCopyToClipboard();
  const copiedCode = isCopied('code');
  const modalRef = useRef<HTMLDivElement>(null);

  useModalFocus(Boolean(baseSkill), onClose, modalRef);

  if (!baseSkill) return null;

  const spec = skillDetailsMap[baseSkill.name] || {};
  const skill: SkillDetail = {
    ...baseSkill,
    ...spec,
    id: spec.id || baseSkill.id,
    role: spec.role || baseSkill.role,
    runtime: spec.runtime || baseSkill.runtime,
    benchmark: spec.benchmark || baseSkill.benchmark,
    projectLink: spec.projectLink || baseSkill.projectLink,
    codeSnippet: spec.codeSnippet || baseSkill.codeSnippet,
    codeLang: spec.codeLang || baseSkill.codeLang,
    bulletPoints: spec.bulletPoints || baseSkill.bulletPoints,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-ink/65 backdrop-blur-sm modal-backdrop-enter"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-modal-title"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="w-full max-w-2xl bg-surface rounded-3xl border border-border-hairline shadow-[var(--shadow-modal)] overflow-hidden max-h-[90vh] flex flex-col relative modal-panel-enter text-ink focus:outline-none"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-border-hairline flex items-start justify-between gap-4 bg-canvas">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-accent-soft text-accent-ink border border-accent-border font-sans">
                {isAr ? skill.categoryName.ar : skill.categoryName.en}
              </span>
              <span className="text-[11px] font-mono text-ink font-bold bg-lime-soft px-2.5 py-0.5 rounded-full border border-lime-border">
                {skill.benchmark}
              </span>
            </div>
            <h3
              id="skill-modal-title"
              className="text-xl sm:text-2xl font-extrabold text-ink font-display pt-0.5"
            >
              {skill.name}
            </h3>
            <p className="text-xs font-mono text-ink-muted">{skill.runtime}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق تفاصيل المهارة' : 'Close skill details'}
            className="w-11 h-11 rounded-xl bg-surface-subtle hover:bg-accent-soft text-ink-secondary hover:text-accent-ink transition-colors cursor-pointer flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 font-sans text-xs sm:text-sm">
          {/* Role & Objective */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-ink-muted uppercase tracking-wider font-sans">
              {isAr ? 'الدور الهندسي في المعمارية' : 'Architectural Role'}
            </h4>
            <p className="text-ink-secondary leading-relaxed font-medium bg-canvas p-4 rounded-2xl border border-border-hairline border-s-2 border-s-accent">
              {isAr ? skill.role.ar : skill.role.en}
            </p>
          </div>

          {/* Implementation Rigor */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-ink-muted uppercase tracking-wider">
              {isAr ? 'معايير الإتقان والتطبيق الفعلي' : 'Implementation Rigor'}
            </h4>
            <ul className="space-y-2">
              {(isAr ? skill.bulletPoints.ar : skill.bulletPoints.en).map((pt, i) => (
                <li key={i} className="flex items-start gap-2.5 text-ink-secondary leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-live shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Editor-Framed Code Snippet */}
          <div className="rounded-2xl overflow-hidden border border-accent-hover bg-ink shadow-inner">
            <div
              dir="ltr"
              className="px-4 py-2.5 bg-[#2e2036] border-b border-white/10 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 text-xs text-canvas font-mono">
                <Code2 className="w-3.5 h-3.5 text-lime" aria-hidden="true" />
                <span>
                  {skill.id}.
                  {skill.codeLang === 'sql' ? 'sql' : skill.codeLang === 'php' ? 'php' : 'ts'}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-accent/60 text-canvas text-[10px] uppercase">
                  {skill.codeLang}
                </span>
              </div>

              <button
                type="button"
                onClick={() => void copy(skill.codeSnippet, 'code')}
                aria-label={isAr ? 'نسخ مقتطف الكود' : 'Copy code snippet'}
                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-canvas flex items-center gap-1.5 transition-colors cursor-pointer text-xs font-sans font-medium"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-lime" aria-hidden="true" />
                    <span className="text-lime font-semibold">{isAr ? 'تم النسخ' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'نسخ' : 'Copy'}</span>
                  </>
                )}
              </button>
            </div>

            <div
              dir="ltr"
              className="p-4 font-mono text-xs text-canvas/95 overflow-x-auto leading-relaxed text-left"
            >
              <pre className="whitespace-pre">
                <code>{skill.codeSnippet}</code>
              </pre>
            </div>
          </div>

          {/* Provenance Footer */}
          <div className="p-4 rounded-2xl bg-accent-soft border border-accent-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Terminal className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              <div>
                <span className="text-xs text-ink-muted block">
                  {isAr ? 'الارتباط العملي الحقيقي:' : 'Live Deployment Proof:'}
                </span>
                <span className="font-bold text-ink">
                  {skill.projectLink?.name || (isAr ? skill.application.ar : skill.application.en)}
                </span>
              </div>
            </div>

            {skill.projectLink?.url && (
              <a
                href={skill.projectLink.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-lime hover:bg-lime-hover text-ink font-bold text-xs transition-colors shrink-0 shadow-xs"
              >
                <span>{isAr ? 'معاينة المشروع الحي' : 'Visit Live Project'}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-border-hairline bg-canvas flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 py-2 rounded-xl bg-ink text-canvas text-xs font-semibold hover:bg-accent transition-colors cursor-pointer"
          >
            {isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
