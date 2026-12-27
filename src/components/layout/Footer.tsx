'use client';

import React from 'react';
import { Mail } from 'lucide-react';
import { BrandMonogram } from '@/components/common/BrandMonogram';
import { GithubIcon, LinkedinIcon, WhatsAppIcon } from '@/components/common/SocialIcons';
import { Dictionary, ProfileData } from '@/lib/schemas';

interface FooterProps {
  lang: 'ar' | 'en';
  dict: Dictionary;
  profile: ProfileData;
}

export const Footer: React.FC<FooterProps> = ({ lang, dict, profile }) => {
  const isAr = lang === 'ar';
  const cleanPhone = (profile.contact.phoneIntl || '970598642728').replace(/[^0-9]/g, '');

  const quickLinks = [
    { href: '#about', label: dict.nav.about },
    { href: '#projects', label: dict.nav.projects },
    { href: '#certificates', label: dict.nav.certificates },
    { href: '#skills', label: dict.nav.skills },
    { href: '#contact', label: dict.nav.contact },
  ];

  return (
    <footer className="border-t border-border-hairline bg-surface text-ink-muted py-12 pb-24 sm:pb-12 relative overflow-hidden font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand Info with Bespoke Orbital HB Monogram */}
          <div className="flex items-center gap-3">
            <BrandMonogram variant="light" className="w-12 h-10 shrink-0" />
            <div>
              <div className="text-sm sm:text-base font-bold text-ink font-sans">
                {isAr ? 'المهندسة هديل عماد بارود' : 'Eng. Hadeel Emad Baroud'}
              </div>
              <div className="text-xs text-ink-secondary font-medium font-sans">
                {isAr
                  ? 'هندسة حاسوب ونظم — جامعة الأزهر'
                  : 'Computer Systems Engineering — Al-Azhar University'}
              </div>
            </div>
          </div>

          {/* Social Icons (44x44px minimum touch targets) */}
          <div className="flex items-center gap-2.5">
            <a
              href={`https://wa.me/${cleanPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-11 h-11 rounded-xl bg-canvas hover:bg-lime-soft border border-border-hairline hover:border-lime-border text-ink-secondary hover:text-ink flex items-center justify-center transition-colors shadow-2xs"
              title="WhatsApp"
              aria-label={isAr ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}
            >
              <WhatsAppIcon className="w-4 h-4" />
            </a>
            <a
              href={profile.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="w-11 h-11 rounded-xl bg-canvas hover:bg-surface-subtle border border-border-hairline hover:border-border-strong text-ink-secondary hover:text-ink flex items-center justify-center transition-colors shadow-2xs"
              title="GitHub"
              aria-label={isAr ? 'المستودعات البرمجية على جيت هاب' : 'GitHub Repositories'}
            >
              <GithubIcon className="w-4 h-4" />
            </a>
            <a
              href={profile.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="w-11 h-11 rounded-xl bg-canvas hover:bg-accent-soft border border-border-hairline hover:border-accent-border text-ink-secondary hover:text-accent-ink flex items-center justify-center transition-colors shadow-2xs"
              title="LinkedIn"
              aria-label={isAr ? 'الملف الشخصي على لينكد إن' : 'LinkedIn Profile'}
            >
              <LinkedinIcon className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${profile.contact.email}`}
              className="w-11 h-11 rounded-xl bg-canvas hover:bg-accent-soft border border-border-hairline hover:border-accent-border text-ink-secondary hover:text-accent-ink flex items-center justify-center transition-colors shadow-2xs"
              title="Email"
              aria-label={isAr ? 'إرسال بريد إلكتروني' : 'Send an email'}
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Quick Section Navigation + Legal Colophon */}
        <div className="pt-6 border-t border-border-hairline flex flex-col lg:flex-row items-center justify-between gap-4 text-xs">
          <nav
            aria-label={isAr ? 'روابط سريعة' : 'Footer Navigation'}
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-medium text-ink-secondary"
          >
            {quickLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-accent transition-colors py-1"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="text-center lg:text-end text-ink-muted font-medium space-y-0.5">
            <div>{dict.footer.rights}</div>
            <div>{dict.footer.tagline}</div>
          </div>
        </div>
      </div>
    </footer>
  );
};
