'use client';

import React, { useState } from 'react';
import { Lock, AlertTriangle, Loader2 } from 'lucide-react';
import { BrandMonogram } from '@/components/common/BrandMonogram';
import type { Dictionary } from '@/types/dictionary';

interface AdminLoginCardProps {
  labels: Dictionary['admin'];
  authConfigured: boolean;
  onSuccess: (email: string) => void;
}

export const AdminLoginCard: React.FC<AdminLoginCardProps> = ({
  labels,
  authConfigured,
  onSuccess,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { success?: boolean; email?: string; error?: string };
      if (!res.ok || !data.success || !data.email) {
        setError(data.error ?? labels.errorGeneric);
        return;
      }
      onSuccess(data.email);
    } catch {
      setError(labels.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-border-hairline bg-surface p-7 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#3c1e45] flex items-center justify-center p-2.5">
            <BrandMonogram variant="dark" className="w-full h-auto" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">{labels.loginTitle}</h1>
            <p className="text-sm text-ink-muted mt-1">{labels.loginSubtitle}</p>
          </div>
        </div>

        {!authConfigured && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-accent-border bg-accent-soft p-3.5 text-xs text-ink-secondary leading-relaxed"
          >
            <AlertTriangle className="w-4 h-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />
            <span>{labels.authNotConfigured}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#b4233c]/30 bg-[#b4233c]/5 px-3.5 py-2.5 text-xs text-[#b4233c]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5 text-xs font-semibold text-ink-secondary">
            <span>{labels.emailLabel}</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              dir="ltr"
              className="w-full rounded-xl border border-border-strong bg-canvas/50 px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5 text-xs font-semibold text-ink-secondary">
            <span>{labels.passwordLabel}</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              dir="ltr"
              className="w-full rounded-xl border border-border-strong bg-canvas/50 px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={submitting || !authConfigured}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-50 px-4 py-3 text-sm font-bold text-white transition-colors cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Lock className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{submitting ? labels.signingIn : labels.signIn}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
