'use client';

import React from 'react';
import { Eye, EyeOff, Trash2 } from 'lucide-react';
import type { Dictionary } from '@/types/dictionary';
import type { DocItem } from './knowledgeTypes';

interface AdminDocumentsListProps {
  docs: DocItem[];
  labels: Dictionary['admin'];
  onPatch: (id: string, patch: { isActive?: boolean; visibility?: 'public' | 'private' }) => void;
  onDelete: (id: string) => void;
}

export const AdminDocumentsList: React.FC<AdminDocumentsListProps> = ({
  docs,
  labels,
  onPatch,
  onDelete,
}) => (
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
              onPatch(doc.id, {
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
            onClick={() => onPatch(doc.id, { isActive: !doc.isActive })}
            className="rounded-lg border border-border-strong px-2.5 py-1.5 font-semibold hover:bg-surface-subtle cursor-pointer"
          >
            {doc.isActive ? labels.active : labels.inactive}
          </button>
          <button
            type="button"
            aria-label={labels.delete}
            onClick={() => onDelete(doc.id)}
            className="rounded-lg border border-[#b4233c]/30 p-1.5 text-[#b4233c] hover:bg-[#b4233c]/10 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    ))}
  </div>
);
