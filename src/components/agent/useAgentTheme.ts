'use client';

import { useSyncExternalStore } from 'react';

const THEME_STORAGE_KEY = 'hb_agent_theme';
const SESSION_STORAGE_KEY = 'hb_agent_session_id';

const themeListeners = new Set<() => void>();
let fallbackThemeMemory: 'light' | 'dark' = 'light';

function subscribeAgentTheme(listener: () => void): () => void {
  themeListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) listener();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage);
  }
  return () => {
    themeListeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', onStorage);
    }
  };
}

function getAgentThemeSnapshot(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return fallbackThemeMemory;
  }
}

function getAgentThemeServerSnapshot(): 'light' | 'dark' {
  return 'light';
}

export function setStoredAgentTheme(next: 'light' | 'dark'): void {
  fallbackThemeMemory = next;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage access errors
  }
  themeListeners.forEach(fn => fn());
}

/**
 * Hydration-safe scoped Light/Dark theme store for the `/chat` AI Agent workspace.
 */
export function useAgentTheme(): 'light' | 'dark' {
  return useSyncExternalStore(
    subscribeAgentTheme,
    getAgentThemeSnapshot,
    getAgentThemeServerSnapshot
  );
}

export function readStoredSessionId(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    return window.sessionStorage.getItem(SESSION_STORAGE_KEY) || undefined;
  } catch {
    return undefined;
  }
}

export function writeStoredSessionId(id: string | undefined): void {
  if (typeof window === 'undefined') return;
  try {
    if (id) {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, id);
    } else {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
}
