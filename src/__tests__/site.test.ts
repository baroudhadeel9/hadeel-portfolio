import { describe, it, expect, afterEach } from 'vitest';
import { getSiteUrl } from '@/lib/site';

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
});
