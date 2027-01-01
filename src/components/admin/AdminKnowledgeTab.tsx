'use client';

import React, { useEffect, useState } from 'react';
import type { Dictionary } from '@/types/dictionary';
import { AdminDocumentsList } from './AdminDocumentsList';
import { AdminKnowledgeSyncBar } from './AdminKnowledgeSyncBar';
import { AdminManualDocForm, type ManualDocDraft } from './AdminManualDocForm';
import type { DocItem } from './knowledgeTypes';

interface AdminKnowledgeTabProps {
  labels: Dictionary['admin'];
}

export const AdminKnowledgeTab: React.FC<AdminKnowledgeTabProps> = ({ labels }) => {
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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

  const runAction = async (request: () => Promise<Response>): Promise<boolean> => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await request();
      const json = (await res.json()) as { success?: boolean; error?: string };
      const ok = res.ok && Boolean(json.success);
      setStatusMsg(ok ? labels.saved : (json.error ?? labels.errorGeneric));
      if (ok) await loadDocs();
      return ok;
    } finally {
      setBusy(false);
    }
  };

  const handleSyncPortfolio = () =>
    void runAction(() =>
      fetch('/api/admin/knowledge/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'portfolio' }),
      })
    );

  const handleSyncGithub = (repos: string[]) =>
    void runAction(() =>
      fetch('/api/admin/knowledge/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'github', repos }),
      })
    );

  const handleUploadPdf = (file: File) =>
    void runAction(() => {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name.replace(/\.pdf$/i, ''));
      fd.append('category', 'cv');
      fd.append('visibility', 'public');
      return fetch('/api/admin/knowledge/upload', { method: 'POST', body: fd });
    });

  const handleManualSubmit = (draft: ManualDocDraft) =>
    runAction(() =>
      fetch('/api/admin/knowledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      })
    );

  const handlePatch = (
    id: string,
    patch: { isActive?: boolean; visibility?: 'public' | 'private' }
  ) =>
    void (async () => {
      const res = await fetch(`/api/admin/knowledge/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (res.ok) await loadDocs();
    })();

  const handleDelete = (id: string) =>
    void (async () => {
      const res = await fetch(`/api/admin/knowledge/${id}`, { method: 'DELETE' });
      if (res.ok) await loadDocs();
    })();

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

      <AdminKnowledgeSyncBar
        labels={labels}
        busy={busy}
        onSyncPortfolio={handleSyncPortfolio}
        onSyncGithub={handleSyncGithub}
        onUploadPdf={handleUploadPdf}
      />

      <AdminManualDocForm labels={labels} busy={busy} onSubmit={handleManualSubmit} />

      <AdminDocumentsList
        docs={docs}
        labels={labels}
        onPatch={handlePatch}
        onDelete={handleDelete}
      />
    </div>
  );
};
