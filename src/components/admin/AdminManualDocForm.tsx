'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Dictionary } from '@/types/dictionary';
import { KNOWLEDGE_CATEGORIES, type KnowledgeCategoryValue } from './knowledgeTypes';

export interface ManualDocDraft {
  externalKey: string;
  title: string;
  category: KnowledgeCategoryValue;
  visibility: 'public' | 'private';
  content: string;
}

interface AdminManualDocFormProps {
  labels: Dictionary['admin'];
  busy: boolean;
  onSubmit: (draft: ManualDocDraft) => Promise<boolean>;
}

export const AdminManualDocForm: React.FC<AdminManualDocFormProps> = ({
  labels,
  busy,
  onSubmit,
}) => {
  const [externalKey, setExternalKey] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<KnowledgeCategoryValue>('faq');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [content, setContent] = useState('');

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSubmit({ externalKey, title, category, visibility, content });
    if (ok) {
      setExternalKey('');
      setTitle('');
      setContent('');
    }
  };

  return (
    <form
      onSubmit={e => void handleFormSubmit(e)}
      className="rounded-2xl border border-border-hairline bg-surface p-5 space-y-4"
    >
      <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
        <Plus className="w-4 h-4 text-accent" aria-hidden="true" />
        <span>{labels.manualAdd}</span>
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input
          required
          value={externalKey}
          onChange={e => setExternalKey(e.target.value)}
          placeholder={labels.docKey}
          dir="ltr"
          className="rounded-xl border border-border-strong bg-canvas/50 px-3 py-2 text-xs text-ink"
        />
        <input
          required
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder={labels.docTitle}
          className="rounded-xl border border-border-strong bg-canvas/50 px-3 py-2 text-xs text-ink"
        />
        <select
          value={category}
          onChange={e => setCategory(e.target.value as KnowledgeCategoryValue)}
          aria-label={labels.docCategory}
          className="rounded-xl border border-border-strong bg-canvas/50 px-3 py-2 text-xs text-ink"
        >
          {KNOWLEDGE_CATEGORIES.map(cat => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          value={visibility}
          onChange={e => setVisibility(e.target.value as 'public' | 'private')}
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
        value={content}
        onChange={e => setContent(e.target.value)}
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
  );
};
