'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface UseCopyToClipboardResult {
  copiedKey: string | null;
  isCopied: (key?: string) => boolean;
  copy: (text: string, key?: string) => Promise<boolean>;
}

const DEFAULT_KEY = '__default__';

/**
 * Safe clipboard helper with error handling, automatic timeout cleanup on unmount,
 * and optional key tracking for lists of copyable items.
 */
export function useCopyToClipboard(resetMs = 2000): UseCopyToClipboardResult {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const copy = useCallback(
    async (text: string, key: string = DEFAULT_KEY): Promise<boolean> => {
      try {
        if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
          return false;
        }
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopiedKey(null), resetMs);
        return true;
      } catch {
        return false;
      }
    },
    [resetMs]
  );

  const isCopied = useCallback((key: string = DEFAULT_KEY) => copiedKey === key, [copiedKey]);

  return { copiedKey, isCopied, copy };
}
