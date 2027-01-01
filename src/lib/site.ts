const DEFAULT_SITE_URL = 'https://hadeel-portfolio-pied.vercel.app';

/**
 * Resolves the canonical public base URL for metadata, robots.txt, and sitemap.xml.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL;
  return (configured || DEFAULT_SITE_URL).replace(/\/+$/, '');
}
