import { describe, it, expect, afterEach } from 'vitest';
import { getSiteUrl, normalizeWhatsAppPhone, getWhatsAppUrl } from '@/lib/site';

describe('site helpers', () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const originalAppUrl = process.env.NEXT_PUBLIC_APP_URL;

  afterEach(() => {
    if (originalSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
    if (originalAppUrl === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
    else process.env.NEXT_PUBLIC_APP_URL = originalAppUrl;
  });

  describe('getSiteUrl', () => {
    it('falls back to the canonical Vercel URL when env vars are unset', () => {
      delete process.env.NEXT_PUBLIC_SITE_URL;
      delete process.env.NEXT_PUBLIC_APP_URL;
      expect(getSiteUrl()).toBe('https://hadeel-portfolio-pied.vercel.app');
    });

    it('prefers NEXT_PUBLIC_SITE_URL and strips trailing slashes', () => {
      process.env.NEXT_PUBLIC_SITE_URL = 'https://example.com///';
      process.env.NEXT_PUBLIC_APP_URL = 'https://fallback.example.com';
      expect(getSiteUrl()).toBe('https://example.com');
    });

    it('uses NEXT_PUBLIC_APP_URL when NEXT_PUBLIC_SITE_URL is empty', () => {
      delete process.env.NEXT_PUBLIC_SITE_URL;
      process.env.NEXT_PUBLIC_APP_URL = 'https://app.example.com/';
      expect(getSiteUrl()).toBe('https://app.example.com');
    });
  });

  describe('normalizeWhatsAppPhone', () => {
    it('strips non-numeric formatting characters', () => {
      expect(normalizeWhatsAppPhone('+970 59-864-2728')).toBe('970598642728');
    });

    it('falls back when empty or undefined', () => {
      expect(normalizeWhatsAppPhone('')).toBe('970598642728');
      expect(normalizeWhatsAppPhone(undefined)).toBe('970598642728');
    });
  });

  describe('getWhatsAppUrl', () => {
    it('builds a base chat URL without message', () => {
      expect(getWhatsAppUrl('+970598642728')).toBe('https://wa.me/970598642728');
    });

    it('URL-encodes optional pre-filled Arabic/English messages', () => {
      const url = getWhatsAppUrl('+970598642728', 'مرحباً Hadeel');
      expect(url).toBe(`https://wa.me/970598642728?text=${encodeURIComponent('مرحباً Hadeel')}`);
    });
  });
});
