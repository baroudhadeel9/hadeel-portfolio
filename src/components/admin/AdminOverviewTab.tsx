'use client';

import React, { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Coins,
  Database,
  FileText,
  Gauge,
  MessageSquare,
  AlertTriangle,
} from 'lucide-react';
import type { Dictionary } from '@/types/dictionary';

interface OverviewPayload {
  databaseConfigured: boolean;
  capabilities: {
    databaseConfigured: boolean;
    googleConfigured: boolean;
    groqConfigured: boolean;
    primaryProvider: string;
    chatModel: string;
  };
  totals: {
    conversations: number;
    messages: number;
    inputTokens: number;
    outputTokens: number;
    estimatedCostUsd: number;
    avgLatencyMs: number;
    documentCount: number;
  };
  gaps: {
    id: string;
    anonymizedQuestion: string;
    topSimilarity: number;
    occurrences: number;
    resolved: boolean;
  }[];
  auditLogs: {
    id: string;
    actor: string;
    action: string;
    target: string | null;
    createdAt: string;
  }[];
}

interface AdminOverviewTabProps {
  labels: Dictionary['admin'];
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({ labels }) => {
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (!res.ok) throw new Error('overview_failed');
      setData((await res.json()) as OverviewPayload);
    } catch {
      setError(labels.errorGeneric);
    }
  };

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch('/api/admin/overview', { cache: 'no-store' });
        if (!res.ok) throw new Error('overview_failed');
        const json = (await res.json()) as OverviewPayload;
        if (!cancelled) setData(json);
      } catch {
        if (!cancelled) setError(labels.errorGeneric);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [labels.errorGeneric]);

  const toggleGap = async (gapId: string, resolved: boolean) => {
    const res = await fetch(`/api/admin/gaps/${gapId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resolved }),
    });
    if (res.ok) {
      await load();
    }
  };

  if (error) {
    return <p className="text-sm text-[#b4233c]">{error}</p>;
  }
  if (!data) {
    return <div className="h-40 rounded-2xl bg-surface-subtle animate-pulse" />;
  }

  const kpis = [
    {
      label: labels.conversations,
      value: data.totals.conversations,
      icon: <MessageSquare className="w-4 h-4" />,
    },
    { label: labels.messages, value: data.totals.messages, icon: <Activity className="w-4 h-4" /> },
    {
      label: labels.tokensUsed,
      value: (data.totals.inputTokens + data.totals.outputTokens).toLocaleString(),
      icon: <Database className="w-4 h-4" />,
    },
    {
      label: labels.estimatedCost,
      value: `$${data.totals.estimatedCostUsd.toFixed(4)}`,
      icon: <Coins className="w-4 h-4" />,
    },
    {
      label: labels.avgLatency,
      value: `${data.totals.avgLatencyMs} ms`,
      icon: <Gauge className="w-4 h-4" />,
    },
    {
      label: labels.documentsCount,
      value: data.totals.documentCount,
      icon: <FileText className="w-4 h-4" />,
    },
  ];

  return (
    <div className="space-y-6">
      {!data.databaseConfigured && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-accent-border bg-accent-soft p-4 text-xs text-ink-secondary">
          <AlertTriangle className="w-4 h-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />
          <span>{labels.dbNotConfigured}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2 text-xs font-mono" dir="ltr">
        <span className="rounded-full border border-border-hairline bg-surface px-3 py-1">
          DB: {data.capabilities.databaseConfigured ? 'ON' : 'OFF'}
        </span>
        <span className="rounded-full border border-border-hairline bg-surface px-3 py-1">
          Gemini: {data.capabilities.googleConfigured ? 'ON' : 'OFF'}
        </span>
        <span className="rounded-full border border-border-hairline bg-surface px-3 py-1">
          Groq: {data.capabilities.groqConfigured ? 'ON' : 'OFF'}
        </span>
        <span className="rounded-full bg-accent-soft text-accent-ink px-3 py-1">
          {data.capabilities.primaryProvider} / {data.capabilities.chatModel}
        </span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map(item => (
          <div
            key={item.label}
            className="rounded-2xl border border-border-hairline bg-surface p-4 space-y-2"
          >
            <div className="flex items-center justify-between text-ink-muted text-xs font-medium">
              <span>{item.label}</span>
              <span className="text-accent">{item.icon}</span>
            </div>
            <div className="font-display text-2xl font-bold text-ink">{item.value}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-border-hairline bg-surface p-5 space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">{labels.gapsTitle}</h2>
          {data.gaps.length === 0 ? (
            <p className="text-sm text-ink-muted">{labels.gapsEmpty}</p>
          ) : (
            <ul className="space-y-2.5">
              {data.gaps.map(gap => (
                <li
                  key={gap.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-border-hairline p-3 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <p className={`text-ink ${gap.resolved ? 'line-through opacity-60' : ''}`}>
                      {gap.anonymizedQuestion}
                    </p>
                    <p className="font-mono text-ink-muted">
                      ×{gap.occurrences} · sim {gap.topSimilarity.toFixed(2)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void toggleGap(gap.id, !gap.resolved)}
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-border-strong px-2.5 py-1 text-[11px] font-semibold hover:bg-surface-subtle cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-live" aria-hidden="true" />
                    <span>{gap.resolved ? labels.reopen : labels.resolve}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border-hairline bg-surface p-5 space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">{labels.auditTitle}</h2>
          <ul className="space-y-2 text-xs">
            {data.auditLogs.length === 0 ? (
              <li className="text-ink-muted">—</li>
            ) : (
              data.auditLogs.map(log => (
                <li
                  key={log.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-canvas/60 px-3 py-2"
                  dir="ltr"
                >
                  <span className="font-mono text-accent-ink truncate">{log.action}</span>
                  <span className="text-ink-muted shrink-0">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </div>
  );
};
