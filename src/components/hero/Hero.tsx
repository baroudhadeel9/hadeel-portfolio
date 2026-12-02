'use client';

import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  GraduationCap,
  Sparkles,
  Mail
} from 'lucide-react';
import { GithubIcon, LinkedinIcon, WhatsAppIcon } from '@/components/common/SocialIcons';
import { Dictionary, ProfileData } from '@/lib/schemas';

interface HeroProps {
  lang: 'ar' | 'en';
  dict: Dictionary;
  profile: ProfileData;
}

import { HeroStatsBar } from './HeroStatsBar';

export const Hero: React.FC<HeroProps> = ({ lang, dict, profile }) => {
  const isAr = lang === 'ar';
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  const cleanPhone = (profile?.contact?.phoneIntl || '970598642728').replace(/[^0-9]/g, '');

  const marqueeSkills = [
    'Next.js 16 App Router',
    'React 19 Server Components',
    'TypeScript',
    'Laravel 11 API',
    'PostgreSQL & Supabase',
    'Pessimistic DB Locking',
    'Three.js & R3F (3D)',
    'Framer Motion',
    'Tailwind CSS v4',
    'Turbopack Engine',
    'Redux Toolkit',
    'Zod Validation',
    'Brevo Notifications',
    'Al-Azhar University',
    '11 Verified Certifications'
  ];

  const nameWords = (dict.hero.name || '').trim().split(/\s+/);
  const half = Math.ceil(nameWords.length / 2);
  const displayName = nameWords.length > 2
    ? [nameWords.slice(0, half).join(' '), nameWords.slice(half).join(' ')]
    : nameWords;

  const heroNameSize = nameWords.length > 2
    ? 'text-[clamp(2rem,9.6vw,3.2rem)] sm:text-[clamp(3rem,5.6vw,6rem)]'
    : 'text-[clamp(2.8rem,13vw,4rem)] sm:text-[clamp(3.5rem,8vw,5rem)] lg:text-[clamp(4rem,6.6vw,6.8rem)]';

  const marqueeContainerRef = useRef<HTMLDivElement>(null);
  const isMarqueeInView = useInView(marqueeContainerRef, { margin: '150px' });

  return (
    <section
      id="about"
      className="relative pt-28 sm:pt-28 md:pt-28 pb-12 sm:pb-16 overflow-hidden bg-[#f8fafc] text-[#0f172a] scroll-mt-24"
    >
      {/* Subtle Minimal Dot Grid Pattern */}
      <div className="absolute inset-0 bg-dot-grid opacity-60 pointer-events-none" />

      {/* Ambient glows */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 w-[720px] h-[420px] bg-indigo-200/40 blur-[120px] rounded-full pointer-events-none -z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex justify-center"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800 shadow-2xs font-ibm">
            <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
            <span>{dict.hero.universityBadge}</span>
          </div>
        </motion.div>

        {/* Name + portrait: portrait sits off-center (end side); name and intro on the start side */}
        <div className="relative mt-6 sm:mt-8 lg:mt-10 grid grid-cols-[1fr_40%] gap-x-3 lg:gap-x-8 lg:grid-cols-2 lg:gap-x-8 lg:items-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-[5] row-start-1 col-start-1 col-span-2 lg:col-span-1 self-start lg:self-end text-start font-black font-tajawal tracking-tighter leading-[0.95] select-none uppercase ${heroNameSize} flex flex-col`}
            aria-label={dict.hero.name}
          >
            {displayName.map((word, i) => (
              <span key={i} className="block whitespace-nowrap">
                {word}
              </span>
            ))}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 row-start-2 row-span-2 col-start-2 lg:row-start-1 lg:col-start-2 lg:row-span-2 self-start justify-self-stretch lg:justify-self-center mt-3 lg:mt-0 w-full max-w-[24rem] lg:max-w-[30rem]"
          >
            {/* Soft glow behind the portrait */}
            <div
              aria-hidden="true"
              className="absolute inset-x-[-12%] top-[8%] bottom-[10%] -z-10 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(closest-side, rgba(99,102,241,0.38), rgba(99,102,241,0) 75%)', filter: 'blur(24px)' }}
            />
            <div
              style={{
                WebkitMaskImage: 'linear-gradient(to bottom, #000 55%, transparent 92%), linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%)',
                maskImage: 'linear-gradient(to bottom, #000 55%, transparent 92%), linear-gradient(to right, transparent 0%, #000 14%, #000 86%, transparent 100%)',
                WebkitMaskComposite: 'source-in',
                maskComposite: 'intersect',
                filter: 'drop-shadow(0 0 36px rgba(99,102,241,0.25))'
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/hadeel-cutout.svg"
                alt="Eng. Hadeel Emad Baroud"
                width={860}
                height={1147}
                fetchPriority="high"
                className="w-full h-auto"
              />
            </div>
            {/* Floating badge, below the faded area */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="absolute -bottom-3 inset-x-0 hidden lg:flex justify-center z-20 cursor-pointer"
            >
              <div className="px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 text-[10px] sm:text-xs font-bold text-slate-800 flex items-center gap-2 shadow-md font-ibm whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Next.js 16 • React 19 • Laravel 11</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Intro, start side */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="contents lg:flex relative z-10 lg:row-start-2 lg:col-start-1 lg:mt-5 flex-col lg:items-start lg:text-start lg:space-y-5"
          >
          <p className="col-start-1 row-start-2 mt-3 lg:mt-0 text-start text-sm sm:text-lg lg:text-xl font-bold text-slate-800 leading-snug font-tajawal max-w-2xl">
            {dict.hero.subspecialty}
          </p>

          <p className="col-start-1 row-start-3 mt-2 lg:mt-0 text-start text-slate-700 text-[13px] sm:text-base leading-relaxed max-w-xl font-ibm">
            {dict.hero.description}
          </p>

          <div className="col-span-2 row-start-4 mt-4 lg:mt-0 lg:col-span-1 w-full flex justify-center lg:justify-start"><HeroStatsBar stats={profile.stats} isAr={isAr} /></div>

            {/* CTA Buttons & Social Icons Row */}
            <div className="col-span-2 row-start-5 mt-4 lg:mt-0 pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              {/* Primary Dark Pill Button */}
              <motion.a
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                href="#projects"
                className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-slate-900 hover:bg-slate-800 shadow-xs hover:shadow-md transition-all duration-200 flex items-center gap-2 cursor-pointer group font-tajawal"
              >
                <span>{dict.hero.ctaProjects}</span>
                <Arrow className="w-4 h-4 transition-transform group-hover:-translate-x-1 rtl:group-hover:-translate-x-1 ltr:group-hover:translate-x-1" />
              </motion.a>

              {/* Secondary Clean White Border Button */}
              <motion.a
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                href="#contact"
                className="px-6 py-3 rounded-xl font-semibold text-sm text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 shadow-2xs hover:shadow-xs transition-all duration-200 flex items-center gap-2 cursor-pointer font-tajawal"
              >
                <span>{dict.hero.ctaContact}</span>
              </motion.a>

              {/* Social Icons Group */}
              <div className="flex items-center gap-2 ms-1">
                <motion.a
                  whileHover={{ y: -3, scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  href={`https://wa.me/${cleanPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 shadow-2xs flex items-center justify-center transition-all duration-200 cursor-pointer"
                  title="WhatsApp"
                  aria-label={dict.hero.chatWhatsApp}
                >
                  <WhatsAppIcon className="w-4 h-4" />
                </motion.a>

                <motion.a
                  whileHover={{ y: -3, scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  href={`mailto:${profile.contact.email}`}
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 shadow-2xs flex items-center justify-center transition-all duration-200 cursor-pointer"
                  title="Email"
                  aria-label={dict.hero.sendEmail}
                >
                  <Mail className="w-4 h-4" />
                </motion.a>

                <motion.a
                  whileHover={{ y: -3, scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  href={profile.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-sky-300 hover:bg-sky-50 text-slate-600 hover:text-sky-700 shadow-2xs flex items-center justify-center transition-all duration-200 cursor-pointer"
                  title="LinkedIn"
                  aria-label={dict.hero.viewLinkedIn}
                >
                  <LinkedinIcon className="w-4 h-4" />
                </motion.a>

                <motion.a
                  whileHover={{ y: -3, scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  href={profile.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-white border border-slate-200 hover:border-slate-400 hover:bg-slate-100 text-slate-600 hover:text-slate-950 shadow-2xs flex items-center justify-center transition-all duration-200 cursor-pointer"
                  title="GitHub"
                  aria-label={dict.hero.viewGitHub}
                >
                  <GithubIcon className="w-4 h-4" />
                </motion.a>
              </div>

            </div>
        </motion.div>
        </div>
      </div>

      {/* Centered Kinetic Tech Marquee Ribbon at bottom of Hero */}
      <div ref={marqueeContainerRef} className="mt-14 sm:mt-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="py-2.5 px-3 rounded-2xl border border-slate-200/90 bg-white/80 backdrop-blur-md text-slate-800 overflow-hidden relative shadow-2xs"
        >
          {/* Left & Right Gradient Fade Masks */}
          <div className="absolute top-0 bottom-0 left-0 w-24 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
          <div className="absolute top-0 bottom-0 right-0 w-24 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />

          <div
            className={isAr ? 'animate-marquee-rtl flex gap-6 items-center' : 'animate-marquee-ltr flex gap-6 items-center'}
            style={{ animationPlayState: isMarqueeInView ? 'running' : 'paused' }}
          >
            {[...marqueeSkills, ...marqueeSkills].map((item, idx) => (
              <div
                key={idx}
                className="inline-flex items-center gap-2.5 px-3.5 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700 whitespace-nowrap shadow-2xs hover:border-slate-300 hover:text-slate-900 transition-colors"
              >
                <Sparkles className="w-3 h-3 text-indigo-500 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

    </section>
  );
};
