'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Globe, LogOut, ExternalLink } from 'lucide-react';
import { useLocale } from '@/components/providers/LocaleProvider';
import { BrandMonogram } from '@/components/common/BrandMonogram';
import { AdminLoginCard } from './AdminLoginCard';
import { AdminOverviewTab } from './AdminOverviewTab';
import { AdminKnowledgeTab } from './AdminKnowledgeTab';
import { AdminSettingsTab } from './AdminSettingsTab';

type AdminTab = 'overview' | 'knowledge' | 'settings' | 'playground';

interface SessionResponse {
  authenticated: boolean;
  email: string | null;
  capabilities: { adminAuthConfigured: boolean };
}

export const AdminAgentDashboard: React.FC = () => {
  const { isAr, dict, toggleLanguage } = useLocale();
  const labels = dict.admin;

  const [session, setSession] = useState<SessionResponse | null>(null);
  const [tab, setTab] = useState<AdminTab>('overview');

  useEffect(() => {
    void (async () => {
      const res = await fetch('/api/admin/auth/session', { cache: 'no-store' });
      if (res.ok) {
        setSession((await res.json()) as SessionResponse);
      }
    })();
  }, []);

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    setSession(prev => (prev ? { ...prev, authenticated: false, email: null } : null));
  };

  if (!session) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas">
        <div className="h-10 w-10 rounded-full border-2 border-accent border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!session.authenticated) {
    return (
      <div dir={isAr ? 'rtl' : 'ltr'} className="min-h-dvh bg-canvas">
        <AdminLoginCard
          labels={labels}
          authConfigured={session.capabilities.adminAuthConfigured}
          onSuccess={email => setSession({ ...session, authenticated: true, email })}
        />
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: labels.tabOverview },
    { id: 'knowledge', label: labels.tabKnowledge },
    { id: 'settings', label: labels.tabSettings },
    { id: 'playground', label: labels.tabPlayground },
  ];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="min-h-dvh bg-canvas text-ink">
      <header className="border-b border-border-hairline bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#3c1e45] flex items-center justify-center p-1.5 shrink-0">
              <BrandMonogram variant="dark" className="w-full h-auto" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold truncate">{labels.title}</h1>
              <p className="text-xs text-ink-muted truncate">{session.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/chat"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent-soft text-accent-ink px-3 py-1.5 text-xs font-semibold hover:opacity-90"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{labels.openLiveChat}</span>
            </Link>
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1 rounded-xl border border-border-hairline px-3 py-1.5 text-xs font-semibold hover:bg-surface-subtle cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{dict.nav.langSwitch}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-strong px-3 py-1.5 text-xs font-semibold hover:bg-surface-subtle cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{labels.signOut}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 space-y-6">
        <nav className="flex flex-wrap gap-2 border-b border-border-hairline pb-3">
          {tabs.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#3c1e45] text-canvas'
                  : 'bg-surface border border-border-hairline text-ink-secondary hover:bg-surface-subtle'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {tab === 'overview' && <AdminOverviewTab labels={labels} />}
        {tab === 'knowledge' && <AdminKnowledgeTab labels={labels} />}
        {tab === 'settings' && <AdminSettingsTab labels={labels} />}
        {tab === 'playground' && (
          <div className="rounded-2xl border border-border-hairline bg-surface p-6 space-y-4">
            <p className="text-sm text-ink-secondary">{labels.playgroundHint}</p>
            <Link
              href="/chat"
              className="inline-flex items-center gap-2 rounded-xl bg-[#5e7a2c] px-4 py-2.5 text-sm font-bold text-white"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>{labels.openLiveChat}</span>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
};
