'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Database, GitBranch, Code2, Server } from 'lucide-react';
import { GithubIcon } from '@/components/common/SocialIcons';

interface TechStackSectionProps {
  lang: 'ar' | 'en';
}

interface TechBadge {
  name: string;
  icon: React.ReactNode;
}

const ReactMark = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="2.2" fill="#38BDF8" />
    <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="#38BDF8" strokeWidth="1.5" />
    <ellipse
      cx="12"
      cy="12"
      rx="9"
      ry="3.6"
      stroke="#38BDF8"
      strokeWidth="1.5"
      transform="rotate(60 12 12)"
    />
    <ellipse
      cx="12"
      cy="12"
      rx="9"
      ry="3.6"
      stroke="#38BDF8"
      strokeWidth="1.5"
      transform="rotate(-60 12 12)"
    />
  </svg>
);

const NextMark = () => (
  <span
    aria-hidden="true"
    className="w-4 h-4 rounded-full bg-ink text-canvas font-mono text-[9px] font-bold inline-flex items-center justify-center shrink-0 leading-none"
  >
    N
  </span>
);

const TsMark = () => (
  <span
    aria-hidden="true"
    className="w-4 h-4 rounded-[4px] bg-[#3178C6] text-white font-mono text-[8px] font-bold inline-flex items-center justify-center shrink-0 leading-none"
  >
    TS
  </span>
);

const JsMark = () => (
  <span
    aria-hidden="true"
    className="w-4 h-4 rounded-[4px] bg-[#F7DF1E] text-[#231829] font-mono text-[8px] font-bold inline-flex items-center justify-center shrink-0 leading-none"
  >
    JS
  </span>
);

const TailwindMark = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="#06B6D4" aria-hidden="true">
    <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C15.61 7.15 14.5 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.3.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.5 12 7 12z" />
  </svg>
);

const ROW_ONE: TechBadge[] = [
  { name: 'React 19', icon: <ReactMark /> },
  { name: 'Next.js 16', icon: <NextMark /> },
  { name: 'TypeScript', icon: <TsMark /> },
  { name: 'JavaScript', icon: <JsMark /> },
  { name: 'Tailwind CSS', icon: <TailwindMark /> },
  {
    name: 'Redux Toolkit',
    icon: <Code2 className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />,
  },
];

const ROW_TWO: TechBadge[] = [
  { name: 'Node.js', icon: <Server className="w-4 h-4 text-live shrink-0" aria-hidden="true" /> },
  {
    name: 'Laravel 11',
    icon: <Code2 className="w-4 h-4 text-[#FF2D20] shrink-0" aria-hidden="true" />,
  },
  {
    name: 'PostgreSQL',
    icon: <Database className="w-4 h-4 text-accent-ink shrink-0" aria-hidden="true" />,
  },
  {
    name: 'Git',
    icon: <GitBranch className="w-4 h-4 text-[#F05032] shrink-0" aria-hidden="true" />,
  },
  { name: 'GitHub', icon: <GithubIcon className="w-4 h-4 text-ink shrink-0" /> },
];

const TechPill: React.FC<{ tech: TechBadge }> = ({ tech }) => (
  <div className="inline-flex items-center gap-2.5 px-4 sm:px-5 py-2.5 rounded-full bg-canvas border border-border-hairline shadow-[0_6px_18px_-14px_rgba(35,24,41,0.18)] hover:border-accent/45 hover:bg-surface hover:-translate-y-0.5 transition-all duration-200 shrink-0">
    {tech.icon}
    <span className="text-xs sm:text-sm font-semibold text-ink font-sans whitespace-nowrap">
      {tech.name}
    </span>
  </div>
);

interface MarqueeRowProps {
  items: TechBadge[];
  direction: 'left' | 'right';
}

const MarqueeRow: React.FC<MarqueeRowProps> = ({ items, direction }) => {
  const trackClass = direction === 'left' ? 'tech-marquee-track-left' : 'tech-marquee-track-right';

  return (
    <div dir="ltr" className="overflow-hidden py-1">
      <div className={trackClass}>
        {/* Primary accessible list */}
        <div className="flex items-center gap-3 sm:gap-3.5 pe-3 sm:pe-3.5 shrink-0">
          {items.map(tech => (
            <TechPill key={`a-${tech.name}`} tech={tech} />
          ))}
        </div>
        {/* Seamless loop duplicate hidden from screen readers */}
        <div
          aria-hidden="true"
          className="flex items-center gap-3 sm:gap-3.5 pe-3 sm:pe-3.5 shrink-0 motion-reduce:hidden"
        >
          {items.map(tech => (
            <TechPill key={`b-${tech.name}`} tech={tech} />
          ))}
        </div>
      </div>
    </div>
  );
};

export const TechStackSection: React.FC<TechStackSectionProps> = ({ lang }) => {
  const isAr = lang === 'ar';

  return (
    <section
      id="tech-stack"
      className="cv-auto py-14 sm:py-20 relative overflow-hidden bg-surface text-ink border-t border-border-hairline scroll-mt-24"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45 }}
          className="space-y-2"
        >
          <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.2rem] font-bold tracking-[-0.02em] text-ink">
            {isAr ? (
              'التقنيات التي أستخدمها'
            ) : (
              <>
                Technologies <span className="italic font-medium text-accent">I use</span>
              </>
            )}
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted font-sans">
            {isAr
              ? 'الأدوات والتقنيات الأساسية التي أعتمد عليها في مشاريعي الحية'
              : 'The core tools and frameworks powering my production projects'}
          </p>
        </motion.div>

        {/* Smooth Opposite-Direction Dual Marquee (Pauses on Hover) */}
        <div className="tech-marquee-mask space-y-3 sm:space-y-3.5">
          <MarqueeRow items={ROW_ONE} direction="left" />
          <MarqueeRow items={ROW_TWO} direction="right" />
        </div>
      </div>
    </section>
  );
};
