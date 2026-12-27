const DEFAULT_SITE_URL = 'https://hadeel-portfolio-pied.vercel.app';
const DEFAULT_WHATSAPP_PHONE = '970598642728';

/**
 * Resolves the canonical public base URL for metadata, robots.txt, and sitemap.xml.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL;
  return (configured || DEFAULT_SITE_URL).replace(/\/+$/, '');
}

/**
 * Strips non-digit characters from an international phone string for wa.me links.
 */
export function normalizeWhatsAppPhone(phoneIntl?: string): string {
  const digits = (phoneIntl || '').replace(/[^0-9]/g, '');
  return digits || DEFAULT_WHATSAPP_PHONE;
}

/**
 * Builds a safe WhatsApp chat URL with an optional URL-encoded pre-filled message.
 */
export function getWhatsAppUrl(phoneIntl?: string, text?: string): string {
  const phone = normalizeWhatsAppPhone(phoneIntl);
  if (!text) {
    return `https://wa.me/${phone}`;
  }
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
