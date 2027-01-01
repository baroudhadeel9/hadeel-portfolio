'use client';

import React, { useState } from 'react';
import { RefreshCw, Upload } from 'lucide-react';
import type { Dictionary } from '@/types/dictionary';

interface AdminKnowledgeSyncBarProps {
  labels: Dictionary['admin'];
  busy: boolean;
  onSyncPortfolio: () => void;
  onSyncGithub: (repos: string[]) => void;
  onUploadPdf: (file: File) => void;
}

export const AdminKnowledgeSyncBar: React.FC<AdminKnowledgeSyncBarProps> = ({
  labels,
  busy,
  onSyncPortfolio,
  onSyncGithub,
  onUploadPdf,
}) => {
  const [reposInput, setReposInput] = useState('baroudhadeel9/EduHub, baroudhadeel9/TO-Do');

  const triggerGithubSync = () => {
    const repos = reposInput
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    if (repos.length > 0) onSyncGithub(repos);
  };

  return (
    <div className="grid md:grid-cols-3 gap-4">
      <button
        type="button"
        disabled={busy}
        onClick={onSyncPortfolio}
        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#5e7a2c] hover:bg-[#4f6724] disabled:opacity-50 px-4 py-3 text-sm font-bold text-white cursor-pointer"
      >
        <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} aria-hidden="true" />
        <span>{labels.syncPortfolio}</span>
      </button>

      <label className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border-strong bg-surface hover:bg-surface-subtle px-4 py-3 text-sm font-bold text-ink cursor-pointer">
        <Upload className="w-4 h-4 text-accent" aria-hidden="true" />
        <span>{labels.uploadPdf}</span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) onUploadPdf(file);
            e.target.value = '';
          }}
        />
      </label>

      <div className="flex gap-2">
        <input
          type="text"
          value={reposInput}
          onChange={e => setReposInput(e.target.value)}
          placeholder={labels.githubReposPlaceholder}
          dir="ltr"
          className="min-w-0 flex-1 rounded-xl border border-border-strong bg-surface px-3 py-2 text-xs text-ink"
        />
        <button
          type="button"
          disabled={busy}
          onClick={triggerGithubSync}
          className="rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-50 px-3 py-2 text-xs font-bold text-white shrink-0 cursor-pointer"
        >
          {labels.syncGithub}
        </button>
      </div>
    </div>
  );
};
