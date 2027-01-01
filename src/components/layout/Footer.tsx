'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, ArrowUp, ArrowUpRight, Sparkles } from 'lucide-react';
import { BrandMonogram, SparkleStar } from '@/components/common/BrandMonogram';
import { GithubIcon, LinkedinIcon, WhatsAppIcon } from '@/components/common/SocialIcons';
import { Dictionary, ProfileData } from '@/lib/schemas';
import { getWhatsAppUrl } from '@/lib/site';

interface FooterProps {
  lang: 'ar' | 'en';
  dict: Dictionary;
  profile: ProfileData;
}

export const Footer: React.FC<FooterProps> = ({ lang, dict, profile }) => {
  const isAr = lang === 'ar';
  const whatsappUrl = getWhatsAppUrl(profile.contact.phoneIntl);

  const quickLinks = [
    { href: '#about', label: dict.nav.about },
    { href: '#projects', label: dict.nav.projects },
    { href: '#certificates', label: dict.nav.certificates },
    { href: '#skills', label: dict.nav.skills },
    { href: '#contact', label: dict.nav.contact },
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="cv-auto border-t border-border-hairline bg-surface text-ink-muted pt-14 sm:pt-16 pb-24 sm:pb-12 relative overflow-hidden font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        {/* Signature Closing Dusty Plum Editorial Band (Echoes Hero Arch) */}
        <div className="relative rounded-[2rem] bg-accent text-canvas p-7 sm:p-10 lg:p-12 overflow-hidden shadow-[0_24px_56px_-24px_rgba(95,60,94,0.45)] flex flex-col lg:flex-row items-center lg:items-end justify-between gap-7 text-center lg:text-start">
          {/* Subtle Architectural Corner Halo */}
          <div
            aria-hidden="true"
            className="absolute -top-20 -end-20 w-64 h-64 rounded-full bg-canvas/8 pointer-events-none"
          />

          <div className="relative z-10 space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-canvas/85">
              <SparkleStar className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? 'م. هديل عماد بارود' : 'HADEEL BAROUD'}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] leading-[1.14] text-canvas">
              {isAr ? (
                'جاهز لبناء مشروعك الرقمي القادم؟'
              ) : (
                <>
                  Ready to build something{' '}
                  <span className="italic font-medium text-lime">thoughtful?</span>
                </>
              )}
            </h2>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 shrink-0">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-6 py-3 rounded-xl bg-lime hover:bg-lime-hover text-ink text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all hover:-translate-y-0.5 active:translate-y-0 shadow-sm"
            >
              <span>{isAr ? 'ابدأ محادثة الآن' : "Let's talk"}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label={isAr ? 'العودة إلى أعلى الصفحة' : 'Back to top'}
              className="w-11 h-11 rounded-xl bg-canvas/12 hover:bg-canvas/20 border border-canvas/25 text-canvas flex items-center justify-center transition-colors cursor-pointer"
              title={isAr ? 'أعلى الصفحة' : 'Back to top'}
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Brand Lockup & Social Links */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <BrandMonogram variant="light" className="w-12 h-10 shrink-0" />
            <div>
              <div className="text-sm sm:text-base font-bold text-ink font-sans">
                {isAr ? 'المهندسة هديل عماد بارود' : 'Eng. Hadeel Emad Baroud'}
              </div>
              <div className="text-xs text-ink-secondary font-medium font-sans">
                {isAr
                  ? 'هندسة أنظمة الحاسوب — جامعة الأزهر'
                  : 'Computer Systems Engineering — Al-Azhar University'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href={whatsappUrl}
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
            {quickLinks.map(item => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-accent transition-colors py-1"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/chat"
              className="inline-flex items-center gap-1 text-accent-ink hover:text-accent font-semibold transition-colors py-1"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isAr ? 'الوكيل الذكي' : 'AI Agent'}</span>
            </Link>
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
