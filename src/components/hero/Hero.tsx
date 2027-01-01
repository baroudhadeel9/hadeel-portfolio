'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowLeft, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon, WhatsAppIcon } from '@/components/common/SocialIcons';
import { SparkleStar } from '@/components/common/BrandMonogram';
import { Dictionary, ProfileData } from '@/lib/schemas';
import { getWhatsAppUrl } from '@/lib/site';
import { HeroStatsBar } from './HeroStatsBar';

interface HeroProps {
  lang: 'ar' | 'en';
  dict: Dictionary;
  profile: ProfileData;
}

export const Hero: React.FC<HeroProps> = ({ lang, dict, profile }) => {
  const isAr = lang === 'ar';
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  const whatsappUrl = getWhatsAppUrl(profile?.contact?.phoneIntl);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const gridParallaxY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const portraitParallaxY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const backingParallaxY = useTransform(scrollYProgress, [0, 1], [0, 32]);

  return (
    <section
      ref={heroRef}
      id="about"
      className="relative pt-28 sm:pt-32 md:pt-36 pb-16 sm:pb-20 overflow-hidden bg-canvas text-ink scroll-mt-24"
    >
      {/* Drifting Soft Editorial Ambient Washes */}
      <div
        aria-hidden="true"
        className="motion-orb-a pointer-events-none absolute -top-24 start-[8%] w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-accent-soft/70 blur-3xl opacity-65"
      />
      <div
        aria-hidden="true"
        className="motion-orb-b pointer-events-none absolute bottom-[-4rem] end-[6%] w-64 sm:w-80 h-64 sm:h-80 rounded-full bg-lime-soft/75 blur-3xl opacity-65"
      />

      {/* Subtle architectural hairline grid fading behind portrait side */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          y: gridParallaxY,
          backgroundImage:
            'linear-gradient(to right, rgba(204,185,170,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(204,185,170,0.22) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: `radial-gradient(ellipse 65% 85% at ${isAr ? '25%' : '75%'} 50%, rgba(0,0,0,0.75) 0%, transparent 75%)`,
          WebkitMaskImage: `radial-gradient(ellipse 65% 85% at ${isAr ? '25%' : '75%'} 50%, rgba(0,0,0,0.75) 0%, transparent 75%)`,
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Primary Editorial Content Column (immediately visible for instant FCP/LCP) */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-start">
            {/* Soft Rounded Identity Eyebrow Pill */}
            <div className="flex items-center justify-center lg:justify-start">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-subtle/80 border border-border-hairline text-xs font-medium text-ink-secondary font-sans">
                <SparkleStar className="w-3.5 h-3.5 shrink-0" color="#5e7a2c" />
                <span>
                  {isAr
                    ? 'م. هديل عماد بارود · مهندسة أنظمة حاسوب ومطورة ويب'
                    : 'Eng. Hadeel Emad Baroud · Systems Engineer & Developer'}
                </span>
              </div>
            </div>

            {/* Monumental Deep-Plum Display Headline */}
            <h1 className="font-display tracking-[-0.025em]">
              {isAr ? (
                <>
                  <span className="block text-4xl sm:text-5xl lg:text-[3.65rem] font-extrabold text-plum-deep leading-[1.2]">
                    مطورة واجهات
                  </span>
                  <span className="block text-4xl sm:text-5xl lg:text-[3.65rem] font-extrabold text-accent leading-[1.2]">
                    وأنظمة ويب متكاملة
                  </span>
                </>
              ) : (
                <>
                  <span className="block text-5xl sm:text-6xl lg:text-[4.6rem] font-bold text-plum-deep leading-[0.98]">
                    Front-end
                  </span>
                  <span className="block text-5xl sm:text-6xl lg:text-[4.6rem] font-medium italic text-accent leading-[1.06]">
                    developer.
                  </span>
                </>
              )}
            </h1>

            {/* Editorial Bio */}
            <p className="text-ink-muted text-sm sm:text-base leading-[1.85] max-w-lg mx-auto lg:mx-0 font-sans">
              {dict.hero.description}
            </p>

            {/* Primary Olive CTA + White Secondary + Social Icon Tiles */}
            <div className="pt-1 flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <div className="flex flex-wrap items-center justify-center gap-2.5 w-full sm:w-auto">
                <motion.a
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  href="#projects"
                  className="btn-sheen min-h-[46px] flex-1 sm:flex-initial justify-center px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-live hover:bg-live-hover shadow-xs transition-colors duration-200 flex items-center gap-2 cursor-pointer group font-sans"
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

              <div className="flex items-center justify-center gap-2 sm:ms-1">
                <motion.a
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  href={whatsappUrl}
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

            {/* Soft Lavender Tinted Verified Stats Panel */}
            <div className="pt-2">
              <HeroStatsBar stats={profile.stats} isAr={isAr} />
            </div>
          </div>

          {/* Soft Layered Lavender Arch Portrait Frame (immediately visible for instant LCP) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[330px] sm:max-w-[375px] lg:max-w-[390px] p-3">
              {/* Tilted Hairline Lavender Outer Frame */}
              <div
                aria-hidden="true"
                className="motion-arch-drift absolute inset-2 -rotate-3 rtl:rotate-3 rounded-ss-[5.75rem] sm:rounded-ss-[6.75rem] rounded-se-[1.75rem] rounded-ee-[1.75rem] rounded-es-[1.75rem] border border-accent-border pointer-events-none"
              />

              {/* Soft Translucent Lavender Backing Wash */}
              <motion.div
                aria-hidden="true"
                style={{ y: backingParallaxY }}
                className="absolute inset-3 translate-x-2.5 translate-y-2.5 rtl:-translate-x-2.5 rotate-2 rtl:-rotate-2 rounded-ss-[5.75rem] sm:rounded-ss-[6.75rem] rounded-se-[1.75rem] rounded-ee-[1.75rem] rounded-es-[1.75rem] bg-accent-soft/85 pointer-events-none"
              />

              {/* Delicate Pastel-Plum Sparkle Accents */}
              <SparkleStar
                className="motion-twinkle w-7 h-7 absolute top-2 -start-4 z-30 pointer-events-none opacity-85"
                color="#d7c0d6"
              />
              <SparkleStar
                className="motion-twinkle-delay w-4 h-4 absolute top-11 -start-7 z-30 pointer-events-none opacity-65"
                color="#d7c0d6"
              />

              {/* Clean Alabaster Bordered Portrait Arch */}
              <motion.div
                style={{ y: portraitParallaxY }}
                className="relative z-10 rounded-ss-[5.5rem] sm:rounded-ss-[6.5rem] rounded-se-[1.5rem] rounded-ee-[1.5rem] rounded-es-[1.5rem] overflow-hidden border-[5px] border-surface bg-surface shadow-[0_24px_56px_-24px_rgba(60,30,69,0.22)]"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface-subtle">
                  <Image
                    src="/hadeel-profile.jpg"
                    alt={isAr ? 'المهندسة هديل بارود' : 'Eng. Hadeel Baroud'}
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(max-width: 640px) 310px, (max-width: 1024px) 355px, 370px"
                    className="object-cover object-center scale-[1.07] origin-[0%_90%] brightness-[0.99] contrast-[1.03] saturate-[1.04]"
                  />
                  {/* Soft warm glaze harmonizing white studio wall with cream canvas */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-canvas/25 mix-blend-multiply pointer-events-none"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
