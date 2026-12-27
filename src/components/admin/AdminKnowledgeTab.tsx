'use client';

import React, { useEffect, useState } from 'react';
import { RefreshCw, Upload, Trash2, Eye, EyeOff, Plus } from 'lucide-react';
import type { Dictionary } from '@/types/dictionary';

interface DocItem {
  id: string;
  sourceType: string;
  externalKey: string | null;
  title: string;
  visibility: 'public' | 'private';
  category: string;
  isActive: boolean;
  chunkCount: number;
  embeddedCount: number;
  updatedAt: string;
}

interface AdminKnowledgeTabProps {
  labels: Dictionary['admin'];
}

const CATEGORIES = [
  'profile',
  'experience',
  'project',
  'skill',
  'certificate',
  'service',
  'faq',
  'cv',
  'goal',
  'other',
] as const;

export const AdminKnowledgeTab: React.FC<AdminKnowledgeTabProps> = ({ labels }) => {
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [reposInput, setReposInput] = useState('baroudhadeel9/EduHub, baroudhadeel9/TO-Do');

  const [manualKey, setManualKey] = useState('');
  const [manualTitle, setManualTitle] = useState('');
  const [manualCategory, setManualCategory] = useState<(typeof CATEGORIES)[number]>('faq');
  const [manualVisibility, setManualVisibility] = useState<'public' | 'private'>('public');
  const [manualContent, setManualContent] = useState('');

  const loadDocs = async () => {
    const res = await fetch('/api/admin/knowledge', { cache: 'no-store' });
    if (res.ok) {
      const json = (await res.json()) as { documents?: DocItem[] };
      setDocs(json.documents ?? []);
    }
  };

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const res = await fetch('/api/admin/knowledge', { cache: 'no-store' });
      if (res.ok && !cancelled) {
        const json = (await res.json()) as { documents?: DocItem[] };
        setDocs(json.documents ?? []);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const syncPortfolio = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/knowledge/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'portfolio' }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      setStatusMsg(res.ok && json.success ? labels.saved : (json.error ?? labels.errorGeneric));
      await loadDocs();
    } finally {
      setBusy(false);
    }
  };

  const syncGithub = async () => {
    const repos = reposInput
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    if (repos.length === 0) return;

    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/knowledge/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'github', repos }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      setStatusMsg(res.ok && json.success ? labels.saved : (json.error ?? labels.errorGeneric));
      await loadDocs();
    } finally {
      setBusy(false);
    }
  };

  const uploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name.replace(/\.pdf$/i, ''));
      fd.append('category', 'cv');
      fd.append('visibility', 'public');
      const res = await fetch('/api/admin/knowledge/upload', { method: 'POST', body: fd });
      const json = (await res.json()) as { success?: boolean; error?: string };
      setStatusMsg(res.ok && json.success ? labels.saved : (json.error ?? labels.errorGeneric));
      await loadDocs();
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const submitManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          externalKey: manualKey,
          title: manualTitle,
          category: manualCategory,
          visibility: manualVisibility,
          content: manualContent,
        }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string };
      if (res.ok && json.success) {
        setStatusMsg(labels.saved);
        setManualKey('');
        setManualTitle('');
        setManualContent('');
        await loadDocs();
      } else {
        setStatusMsg(json.error ?? labels.errorGeneric);
      }
    } finally {
      setBusy(false);
    }
  };

  const patchDoc = async (
    id: string,
    patch: { isActive?: boolean; visibility?: 'public' | 'private' }
  ) => {
    const res = await fetch(`/api/admin/knowledge/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) await loadDocs();
  };

  const deleteDoc = async (id: string) => {
    const res = await fetch(`/api/admin/knowledge/${id}`, { method: 'DELETE' });
    if (res.ok) await loadDocs();
  };

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div
          role="status"
          className="rounded-xl border border-accent-border bg-accent-soft px-4 py-2.5 text-xs font-medium text-ink"
        >
          {statusMsg}
        </div>
      )}

      {/* Sync & Upload Actions */}
      <div className="grid md:grid-cols-3 gap-4">
        <button
          type="button"
          disabled={busy}
          onClick={() => void syncPortfolio()}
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
            onChange={e => void uploadPdf(e)}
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
            onClick={() => void syncGithub()}
            className="rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-50 px-3 py-2 text-xs font-bold text-white shrink-0 cursor-pointer"
          >
            {labels.syncGithub}
          </button>
        </div>
      </div>

      {/* Manual Document Form */}
      <form
        onSubmit={e => void submitManual(e)}
        className="rounded-2xl border border-border-hairline bg-surface p-5 space-y-4"
      >
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
          <Plus className="w-4 h-4 text-accent" aria-hidden="true" />
          <span>{labels.manualAdd}</span>
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            required
            value={manualKey}
            onChange={e => setManualKey(e.target.value)}
            placeholder={labels.docKey}
            dir="ltr"
            className="rounded-xl border border-border-strong bg-canvas/50 px-3 py-2 text-xs text-ink"
          />
          <input
            required
            value={manualTitle}
            onChange={e => setManualTitle(e.target.value)}
            placeholder={labels.docTitle}
            className="rounded-xl border border-border-strong bg-canvas/50 px-3 py-2 text-xs text-ink"
          />
          <select
            value={manualCategory}
            onChange={e => setManualCategory(e.target.value as (typeof CATEGORIES)[number])}
            aria-label={labels.docCategory}
            className="rounded-xl border border-border-strong bg-canvas/50 px-3 py-2 text-xs text-ink"
          >
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            value={manualVisibility}
            onChange={e => setManualVisibility(e.target.value as 'public' | 'private')}
            aria-label={labels.docVisibility}
            className="rounded-xl border border-border-strong bg-canvas/50 px-3 py-2 text-xs text-ink"
          >
            <option value="public">{labels.docPublic}</option>
            <option value="private">{labels.docPrivate}</option>
          </select>
        </div>
        <textarea
          required
          rows={3}
          value={manualContent}
          onChange={e => setManualContent(e.target.value)}
          placeholder={labels.docContent}
          className="w-full rounded-xl border border-border-strong bg-canvas/50 px-3.5 py-2.5 text-sm text-ink"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-50 px-4 py-2 text-xs font-bold text-white cursor-pointer"
        >
          {labels.saveDoc}
        </button>
      </form>

      {/* Documents List */}
      <div className="space-y-2.5">
        {docs.map(doc => (
          <div
            key={doc.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-hairline bg-surface px-4 py-3 text-xs"
          >
            <div className="min-w-0 space-y-1">
              <div className="font-bold text-ink truncate">{doc.title}</div>
              <div className="flex flex-wrap gap-2 font-mono text-[11px] text-ink-muted" dir="ltr">
                <span>{doc.sourceType}</span>
                <span>· {doc.category}</span>
                <span>
                  · {doc.chunkCount} chunks ({doc.embeddedCount} vec)
                </span>
                <span className={doc.visibility === 'public' ? 'text-live' : 'text-accent-ink'}>
                  · {doc.visibility}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  void patchDoc(doc.id, {
                    visibility: doc.visibility === 'public' ? 'private' : 'public',
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-border-strong px-2.5 py-1.5 font-semibold hover:bg-surface-subtle cursor-pointer"
              >
                {doc.visibility === 'public' ? (
                  <Eye className="w-3.5 h-3.5 text-live" aria-hidden="true" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                )}
                <span>{doc.visibility === 'public' ? 'public' : 'private'}</span>
              </button>
              <button
                type="button"
                onClick={() => void patchDoc(doc.id, { isActive: !doc.isActive })}
                className="rounded-lg border border-border-strong px-2.5 py-1.5 font-semibold hover:bg-surface-subtle cursor-pointer"
              >
                {doc.isActive ? labels.active : labels.inactive}
              </button>
              <button
                type="button"
                aria-label={labels.delete}
                onClick={() => void deleteDoc(doc.id)}
                className="rounded-lg border border-[#b4233c]/30 p-1.5 text-[#b4233c] hover:bg-[#b4233c]/10 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
