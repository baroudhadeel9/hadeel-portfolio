'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon, WhatsAppIcon } from '@/components/common/SocialIcons';
import { SparkleStar } from '@/components/common/BrandMonogram';
import { Dictionary, ProfileData } from '@/lib/schemas';
import { HeroStatsBar } from './HeroStatsBar';

interface HeroProps {
  lang: 'ar' | 'en';
  dict: Dictionary;
  profile: ProfileData;
}

export const Hero: React.FC<HeroProps> = ({ lang, dict, profile }) => {
  const isAr = lang === 'ar';
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  const cleanPhone = (profile?.contact?.phoneIntl || '970598642728').replace(/[^0-9]/g, '');

  const coreStackStrip = [
    { num: '01', label: 'Next.js 16', role: isAr ? 'هندسة الواجهات والخادم' : 'App Router & RSC' },
    { num: '02', label: 'React 19', role: isAr ? 'مكونات تفاعلية سريعة' : 'Concurrent UI' },
    { num: '03', label: 'TypeScript', role: isAr ? 'أمان الأنواع الصارم' : 'Strict Type Safety' },
    { num: '04', label: 'AI & Agents', role: isAr ? 'تطوير وأتمتة ذكية' : 'Tool Use & LLMs' },
  ];

  return (
    <section
      id="about"
      className="relative pt-24 sm:pt-28 md:pt-30 pb-16 sm:pb-24 overflow-hidden bg-canvas text-ink scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12 sm:space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Primary Editorial Content Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6 text-center lg:text-start"
          >
            {/* Brand Eyebrow with 4-point Botanical Lime Star */}
            <div className="flex items-center justify-center lg:justify-start">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase text-accent-ink font-sans">
                <SparkleStar className="w-3.5 h-3.5 shrink-0" />
                <span>{isAr ? 'م. هديل عماد بارود' : 'HADEEL BAROUD'}</span>
              </div>
            </div>

            {/* Monumental Editorial Display Headline (Faithful to Mockup!) */}
            <div className="space-y-3">
              <h1 className="font-display tracking-[-0.025em]">
                {isAr ? (
                  <>
                    <span className="block text-4xl sm:text-5xl lg:text-[3.8rem] font-extrabold text-ink leading-[1.18]">
                      مطورة واجهات
                    </span>
                    <span className="block text-4xl sm:text-5xl lg:text-[3.8rem] font-bold text-accent leading-[1.18]">
                      وأنظمة ويب.
                    </span>
                  </>
                ) : (
                  <>
                    <span className="block text-5xl sm:text-6xl lg:text-[4.65rem] font-bold text-ink leading-[0.98]">
                      Front-end
                    </span>
                    <span className="block text-5xl sm:text-6xl lg:text-[4.65rem] font-medium italic text-accent leading-[1.06]">
                      developer.
                    </span>
                  </>
                )}
              </h1>

              {/* Full Role & Academic Line */}
              <p className="text-sm sm:text-base font-semibold text-ink-secondary font-sans max-w-md mx-auto lg:mx-0">
                {dict.hero.subspecialty} · {dict.hero.universityBadge}
              </p>
            </div>

            {/* Editorial Bio */}
            <p className="text-ink-muted text-sm sm:text-base leading-relaxed max-w-md mx-auto lg:mx-0 font-sans">
              {dict.hero.description}
            </p>

            {/* Primary Botanical Lime CTA + Hairline Secondary + Social Links */}
            <div className="pt-1 flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-3">
              <div className="flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
                <motion.a
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  href="#projects"
                  className="min-h-[46px] flex-1 sm:flex-initial justify-center px-6 py-2.5 rounded-xl font-bold text-sm text-ink bg-lime hover:bg-lime-hover shadow-xs transition-colors duration-200 flex items-center gap-2 cursor-pointer group font-sans"
                >
                  <span>{dict.hero.ctaProjects}</span>
                  <Arrow
                    className="w-4 h-4 transition-transform group-hover:-translate-x-1 rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </motion.a>

                <motion.a
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  href="#contact"
                  className="min-h-[46px] flex-1 sm:flex-initial justify-center px-6 py-2.5 rounded-xl font-semibold text-sm text-ink bg-surface hover:bg-surface-subtle border border-border-hairline shadow-2xs transition-colors duration-200 flex items-center gap-2 cursor-pointer font-sans"
                >
                  <span>{dict.hero.ctaContact}</span>
                </motion.a>
              </div>

              {/* Clean Warm Social Icons (44x44px minimum touch targets) */}
              <div className="flex items-center justify-center gap-2 sm:ms-1">
                <motion.a
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  href={`https://wa.me/${cleanPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 rounded-xl bg-surface border border-border-hairline hover:border-lime-border hover:bg-lime-soft text-ink-secondary hover:text-ink shadow-2xs flex items-center justify-center transition-colors duration-200 cursor-pointer"
                  title="WhatsApp"
                  aria-label={dict.hero.chatWhatsApp}
                >
                  <WhatsAppIcon className="w-4 h-4" />
                </motion.a>

                <motion.a
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  href={`mailto:${profile.contact.email}`}
                  className="w-11 h-11 rounded-xl bg-surface border border-border-hairline hover:border-accent-border hover:bg-accent-soft text-ink-secondary hover:text-accent-ink shadow-2xs flex items-center justify-center transition-colors duration-200 cursor-pointer"
                  title="Email"
                  aria-label={dict.hero.sendEmail}
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </motion.a>

                <motion.a
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  href={profile.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 rounded-xl bg-surface border border-border-hairline hover:border-accent-border hover:bg-accent-soft text-ink-secondary hover:text-accent-ink shadow-2xs flex items-center justify-center transition-colors duration-200 cursor-pointer"
                  title="LinkedIn"
                  aria-label={dict.hero.viewLinkedIn}
                >
                  <LinkedinIcon className="w-4 h-4" />
                </motion.a>

                <motion.a
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  href={profile.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-11 h-11 rounded-xl bg-surface border border-border-hairline hover:border-border-strong hover:bg-surface-subtle text-ink-secondary hover:text-ink shadow-2xs flex items-center justify-center transition-colors duration-200 cursor-pointer"
                  title="GitHub"
                  aria-label={dict.hero.viewGitHub}
                >
                  <GithubIcon className="w-4 h-4" />
                </motion.a>
              </div>
            </div>

            {/* Clean Engineering Stats Bar */}
            <div className="pt-1">
              <HeroStatsBar stats={profile.stats} isAr={isAr} />
            </div>
          </motion.div>

          {/* Signature Editorial Gallery Portrait Arch */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[335px] sm:max-w-[390px] lg:max-w-[410px] pb-4 pe-4 sm:pb-5 sm:pe-5">
              {/* Architectural Dusty Plum Backing Arch (30% brand color) */}
              <div
                aria-hidden="true"
                className="absolute inset-0 top-4 sm:top-5 start-4 sm:start-5 rounded-ss-[5.75rem] sm:rounded-ss-[7rem] rounded-se-[1.75rem] rounded-ee-[1.75rem] rounded-es-[1.75rem] bg-accent shadow-[0_28px_56px_-22px_rgba(95,60,94,0.42)]"
              />

              {/* Signature 4-point Botanical Lime Sparkle Star in clean open space */}
              <SparkleStar className="w-7 h-7 sm:w-8 sm:h-8 absolute -top-3.5 end-0 sm:-top-4 sm:end-0 z-30 pointer-events-none" />

              {/* Secondary subtle lime dot echo for gallery poise */}
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 rounded-full bg-lime border border-canvas absolute bottom-8 -start-2.5 z-30 pointer-events-none shadow-xs"
              />

              {/* Museum-Grade Cream Passe-Partout Mat */}
              <div className="relative z-10 p-2.5 sm:p-3 rounded-ss-[5.75rem] sm:rounded-ss-[7rem] rounded-se-[1.75rem] rounded-ee-[1.75rem] rounded-es-[1.75rem] bg-surface border border-border-hairline shadow-[0_22px_52px_-24px_rgba(35,24,41,0.2)]">
                {/* Full-Bleed Native 3:4 Portrait Arch */}
                <div className="relative aspect-[3/4] w-full rounded-ss-[5.05rem] sm:rounded-ss-[6.25rem] rounded-se-[1.2rem] rounded-ee-[1.2rem] rounded-es-[1.2rem] overflow-hidden bg-surface-subtle">
                  <Image
                    src="/hadeel-profile.jpg"
                    alt={isAr ? 'المهندسة هديل بارود' : 'Eng. Hadeel Baroud'}
                    fill
                    priority
                    sizes="(max-width: 640px) 315px, (max-width: 1024px) 366px, 386px"
                    className="object-cover object-center scale-[1.07] origin-[0%_90%] brightness-[0.99] contrast-[1.03] saturate-[1.05]"
                  />
                  {/* Soft warm glaze harmonizing white studio wall with cream canvas */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-canvas/35 mix-blend-multiply pointer-events-none"
                  />
                  {/* Delicate inner architectural edge definition */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-ss-[5.05rem] sm:rounded-ss-[6.25rem] rounded-se-[1.2rem] rounded-ee-[1.2rem] rounded-es-[1.2rem] ring-1 ring-inset ring-ink/8 pointer-events-none"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Editorial Index Bar (Table-of-Contents Craft Strip) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="border-y border-border-hairline grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-border-hairline rtl:divide-x-reverse bg-surface/60 rounded-2xl overflow-hidden"
        >
          {coreStackStrip.map((item) => (
            <div
              key={item.label}
              className="px-4 sm:px-5 py-4 flex flex-col justify-between gap-1 hover:bg-surface transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold text-accent-ink tracking-wider">
                  {item.num}
                </span>
                <SparkleStar className="w-2.5 h-2.5 shrink-0" />
              </div>
              <div className="text-sm font-bold text-ink font-mono truncate mt-1">
                {item.label}
              </div>
              <div className="text-xs text-ink-muted font-sans truncate">{item.role}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
