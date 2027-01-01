'use client';

import React from 'react';

interface AgentChatErrorBannerProps {
  message: string;
  email: string;
  retryLabel: string;
  contactLabel: string;
  onRetry: () => void;
}

export const AgentChatErrorBanner: React.FC<AgentChatErrorBannerProps> = ({
  message,
  email,
  retryLabel,
  contactLabel,
  onRetry,
}) => (
  <div
    role="alert"
    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#b4233c]/30 bg-[var(--agent-surface)] px-4 py-3 text-xs text-[var(--agent-ink)]"
  >
    <span>{message}</span>
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-[var(--agent-accent)] px-3 py-1.5 font-semibold text-white cursor-pointer"
      >
        {retryLabel}
      </button>
      <a
        href={`mailto:${email}`}
        className="rounded-lg border border-[var(--agent-border-strong)] px-3 py-1.5 font-semibold"
      >
        {contactLabel}
      </a>
    </div>
  </div>
);
