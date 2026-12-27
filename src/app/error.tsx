'use client';

import React, { useEffect } from 'react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('Unhandled application error:', error);
  }, [error]);

  return (
    <main className="min-h-screen bg-canvas text-ink flex items-center justify-center p-6 selection:bg-ink selection:text-white">
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-3xl bg-surface border border-border-hairline shadow-[var(--shadow-card-hover)]">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold font-mono">
          <span>Application Error</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight font-display">
            حدث خطأ غير متوقع
          </h1>
          <p className="text-sm font-semibold text-ink-secondary font-sans">
            An unexpected error occurred
          </p>
        </div>

        <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-sans">
          نعتذر عن هذا الخلل المؤقت. يمكنك المحاولة مرة أخرى أو تحديث الصفحة.
          <br />
          <span className="text-ink-muted text-xs mt-1 block">
            We apologize for the temporary inconvenience. You can retry the operation.
          </span>
        </p>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 font-sans">
          <button
            type="button"
            onClick={() => reset()}
            className="min-h-[44px] flex-1 px-5 py-3 rounded-xl bg-lime hover:bg-lime-hover text-ink text-xs sm:text-sm font-bold shadow-sm transition-colors active:scale-[0.98] cursor-pointer"
          >
            إعادة المحاولة · Retry
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[44px] flex-1 px-5 py-3 rounded-xl bg-surface-subtle hover:bg-accent-soft text-ink text-xs sm:text-sm font-semibold border border-border-hairline transition-colors active:scale-[0.98] cursor-pointer"
          >
            تحديث · Reload
          </button>
        </div>
      </div>
    </main>
  );
}
