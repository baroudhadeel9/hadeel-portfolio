import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-canvas text-ink flex items-center justify-center p-6 selection:bg-ink selection:text-white">
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-3xl bg-surface border border-border-hairline shadow-[var(--shadow-card-hover)]">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold font-mono">
          <span>Error 404</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-ink tracking-tight font-display">
            الصفحة غير موجودة
          </h1>
          <p className="text-sm font-semibold text-ink-secondary font-sans">Page Not Found</p>
        </div>

        <p className="text-xs sm:text-sm text-ink-muted leading-relaxed font-sans">
          عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها إلى عنوان آخر.
          <br />
          <span className="text-ink-muted text-xs mt-1 block">
            The page you are looking for does not exist or has been relocated.
          </span>
        </p>

        <div className="pt-2">
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center justify-center w-full px-5 py-3 rounded-xl bg-lime hover:bg-lime-hover text-ink text-sm font-bold shadow-sm transition-colors active:scale-[0.98]"
          >
            العودة إلى الصفحة الرئيسية · Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}
