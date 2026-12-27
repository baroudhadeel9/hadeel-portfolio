'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Globe, ArrowUpRight } from 'lucide-react';
import { BrandMonogram } from '@/components/common/BrandMonogram';
import { Dictionary } from '@/lib/schemas';
import { useScrollSpy } from '@/hooks/useScrollSpy';

interface NavbarProps {
  lang: 'ar' | 'en';
  onToggleLang: () => void;
  dict: Dictionary;
}

export const Navbar: React.FC<NavbarProps> = ({ lang, onToggleLang, dict }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { activeSection, setActiveSection, scrollProgress } = useScrollSpy([
    'about',
    'projects',
    'certificates',
    'skills',
    'contact',
  ]);
  const scrolled = scrollProgress > 0.5;
  const isAr = lang === 'ar';

  const navLinks = [
    { id: 'about', href: '#about', label: dict.nav.about },
    { id: 'projects', href: '#projects', label: dict.nav.projects },
    { id: 'certificates', href: '#certificates', label: dict.nav.certificates },
    { id: 'skills', href: '#skills', label: dict.nav.skills },
    { id: 'contact', href: '#contact', label: dict.nav.contact },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setActiveSection(id);
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
      window.history.pushState(null, '', `#${id}`);
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 w-full transition-all duration-200">
      {/* WCAG 2.2 Skip-to-content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[100] focus:px-4 focus:py-2.5 focus:bg-accent focus:text-white focus:text-xs sm:focus:text-sm focus:font-bold focus:rounded-xl focus:shadow-xl font-sans"
      >
        {isAr ? 'تخطي إلى المحتوى الرئيسي' : 'Skip to main content'}
      </a>

      {/* Directional RTL/LTR Scroll Progress Hairline in Olive */}
      <div className="h-[2px] w-full bg-transparent overflow-hidden">
        <div
          className={`h-full w-full bg-live transition-transform duration-150 ${
            isAr ? 'origin-right' : 'origin-left'
          }`}
          style={{ transform: `scaleX(${Math.min(1, Math.max(0, scrollProgress / 100))})` }}
        />
      </div>

      {/* Crisp Editorial Sticky Navbar */}
      <nav
        aria-label={isAr ? 'القائمة الرئيسية' : 'Primary Navigation'}
        className={`w-full transition-all duration-200 border-b ${
          scrolled
            ? 'bg-surface/95 backdrop-blur-md border-border-hairline shadow-[0_8px_28px_-20px_rgba(35,24,41,0.18)] py-2.5'
            : 'bg-surface/92 backdrop-blur-md border-border-hairline py-3 sm:py-3.5'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Bespoke Orbital HB Brand Lockup */}
          <a
            href="#about"
            onClick={e => handleNavClick(e, 'about')}
            className="flex items-center gap-2.5 group cursor-pointer min-h-[44px]"
            aria-label={isAr ? 'الصفحة الرئيسية - هديل بارود' : 'Home - Hadeel Baroud'}
          >
            <BrandMonogram
              variant="light"
              priority
              className="w-11 h-10 shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="text-sm sm:text-base font-bold text-ink group-hover:text-accent transition-colors duration-200 font-sans leading-tight">
                {isAr ? 'هديل بارود' : 'Hadeel Baroud'}
              </span>
              <span className="text-[11px] text-ink-muted leading-none mt-0.5 font-sans">
                {isAr ? 'Hadeel Baroud' : 'هديل بارود'}
              </span>
            </div>
          </a>

          {/* Clean Editorial Desktop Navigation */}
          <div className="hidden md:flex items-center gap-5 lg:gap-7 font-sans">
            {navLinks.map(link => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={e => handleNavClick(e, link.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-xs lg:text-sm transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'text-ink font-semibold'
                      : 'text-ink-muted hover:text-ink font-medium'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute -bottom-3.5 inset-x-0 h-[2.5px] bg-live rounded-full"
                    />
                  )}
                </a>
              );
            })}
          </div>

          {/* Desktop Actions: Language Switch + Olive CTA Pill */}
          <div className="hidden md:flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold text-ink-secondary bg-canvas hover:bg-surface-subtle border border-border-hairline transition-colors duration-200 cursor-pointer flex items-center gap-1.5 font-sans"
              title={isAr ? 'Switch to English' : 'التحويل إلى العربية'}
              aria-label={isAr ? 'Switch to English' : 'التحويل إلى العربية'}
            >
              <Globe className="w-3.5 h-3.5 text-ink-muted shrink-0" aria-hidden="true" />
              <span>{dict.nav.langSwitch}</span>
            </button>

            <a
              href="#contact"
              onClick={e => handleNavClick(e, 'contact')}
              className="min-h-[40px] px-5 py-2 rounded-full text-xs lg:text-sm font-bold text-white bg-live hover:bg-[#4f6824] transition-all duration-200 shadow-2xs flex items-center gap-1.5 cursor-pointer font-sans hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>{isAr ? 'لنتحدث' : "Let's talk"}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {/* Mobile Action Bar (Minimum 44x44px touch targets) */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={onToggleLang}
              className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-surface hover:bg-surface-subtle border border-border-hairline text-ink text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer font-sans"
              aria-label={isAr ? 'Switch to English' : 'التحويل إلى العربية'}
            >
              {isAr ? 'EN' : 'عربي'}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-surface hover:bg-surface-subtle border border-border-hairline text-ink flex items-center justify-center transition-colors duration-200 cursor-pointer"
              aria-label={
                mobileMenuOpen
                  ? isAr
                    ? 'إغلاق القائمة'
                    : 'Close navigation menu'
                  : isAr
                    ? 'فتح القائمة'
                    : 'Open navigation menu'
              }
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 text-ink" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5 text-ink" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Smooth Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-b border-border-hairline bg-canvas backdrop-blur-xl px-4 py-4 space-y-1.5 shadow-[0_18px_40px_-20px_rgba(35,24,41,0.22)] font-sans"
          >
            <div className="space-y-1">
              {navLinks.map(link => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={e => handleNavClick(e, link.id)}
                    className={`min-h-[44px] flex items-center justify-between px-3.5 rounded-xl text-sm transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? 'text-ink bg-surface font-bold border border-border-hairline'
                        : 'text-ink-secondary hover:text-ink hover:bg-surface-subtle/60'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
                    )}
                  </a>
                );
              })}
            </div>

            <div className="pt-2.5 border-t border-border-hairline">
              <a
                href="#contact"
                onClick={e => handleNavClick(e, 'contact')}
                className="min-h-[44px] flex items-center justify-center rounded-xl text-sm font-bold text-ink bg-lime hover:bg-lime-hover shadow-xs transition-colors duration-200 cursor-pointer"
              >
                <span>
                  {isAr ? 'لنتحدث — ' + dict.nav.hireMe : "Let's talk — " + dict.nav.hireMe}
                </span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
