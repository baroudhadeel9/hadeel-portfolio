'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  ReactNode,
} from 'react';
import { MotionConfig } from 'framer-motion';
import type { Locale, Dictionary } from '@/types';
import arDict from '../../../data/locales/ar.json';
import enDict from '../../../data/locales/en.json';

interface LocaleContextType {
  lang: Locale;
  isAr: boolean;
  dict: Dictionary;
  toggleLanguage: () => void;
  setLanguage: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

const LEGACY_STORAGE_KEY = 'hadeel_portfolio_locale';
const STORAGE_KEY = 'hadeel_portfolio_locale_v2';
const listeners = new Set<() => void>();
let inMemoryFallback: Locale | null = null;

function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      inMemoryFallback = null;
      listener();
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}

function readStoredLocale(fallback: Locale): Locale {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'ar' || saved === 'en') {
      return saved;
    }
  } catch {
    // Storage access may be restricted in private browsing contexts
  }
  return inMemoryFallback ?? fallback;
}

function writeStoredLocale(next: Locale): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
    inMemoryFallback = null;
  } catch {
    inMemoryFallback = next;
  }
  listeners.forEach(listener => listener());
}

interface LocaleProviderProps {
  children: ReactNode;
  initialLocale?: Locale;
}

export const LocaleProvider: React.FC<LocaleProviderProps> = ({
  children,
  initialLocale = 'en',
}) => {
  // Server snapshot matches SSR initialLocale to prevent hydration mismatch,
  // then seamlessly syncs with saved localStorage preference on the client.
  const lang = useSyncExternalStore(
    subscribeLocale,
    () => readStoredLocale(initialLocale),
    () => initialLocale
  );

  // Clear obsolete storage key that previously forced returning visitors back to Arabic
  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }, []);

  // Sync document attributes and font styling on language change
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    if (lang === 'ar') {
      document.body.style.fontFamily =
        'var(--font-almarai), system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
    } else {
      document.body.style.fontFamily =
        'var(--font-inter), system-ui, -apple-system, BlinkMacSystemFont, sans-serif';
    }
  }, [lang]);

  const toggleLanguage = () => {
    writeStoredLocale(lang === 'ar' ? 'en' : 'ar');
  };

  const setLanguage = (locale: Locale) => {
    writeStoredLocale(locale);
  };

  const dict = lang === 'ar' ? arDict : enDict;

  return (
    <LocaleContext.Provider
      value={{
        lang,
        isAr: lang === 'ar',
        dict,
        toggleLanguage,
        setLanguage,
      }}
    >
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LocaleContext.Provider>
  );
};

export function useLocale(): LocaleContextType {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
}
