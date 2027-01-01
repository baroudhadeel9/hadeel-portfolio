'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Monitor, Layers, TrendingUp } from 'lucide-react';
import { SparkleStar } from '@/components/common/BrandMonogram';

interface ServicesSectionProps {
  lang: 'ar' | 'en';
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ lang }) => {
  const isAr = lang === 'ar';

  const services = [
    {
      icon: <Monitor className="w-6 h-6 text-white" aria-hidden="true" />,
      iconBg: 'bg-live',
      title: isAr ? 'تطوير واجهات الويب (Frontend)' : 'Front-End Development',
      desc: isAr
        ? 'React 19، Next.js 16، HTML5/CSS3، Tailwind CSS — واجهات سريعة، متجاوبة، ودقيقة التفاصيل.'
        : 'React 19, Next.js 16, HTML5/CSS3, and Tailwind CSS — fast, responsive, pixel-perfect interfaces.',
    },
    {
      icon: <Layers className="w-6 h-6 text-white" aria-hidden="true" />,
      iconBg: 'bg-accent',
      title: isAr ? 'أنظمة وتطبيقات الويب (Web Systems)' : 'Web Systems & Applications',
      desc: isAr
        ? 'تطبيقات متكاملة، ربط APIs وقواعد البيانات، لوحات تحكم، ودعم أصيل للعربية والإنجليزية.'
        : 'Full-stack applications, API & database integration, dashboards, and native bilingual RTL/LTR support.',
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-white" aria-hidden="true" />,
      iconBg: 'bg-live',
      title: isAr ? 'تحسين الأداء والـ SEO' : 'Performance & SEO Optimization',
      desc: isAr
        ? 'رفع سرعة التحميل، تحسين مؤشرات Core Web Vitals، وبنية دلالية متوافقة مع محركات البحث وإمكانية الوصول.'
        : 'Faster load times, Core Web Vitals tuning, semantic SEO markup, and WCAG accessibility standards.',
    },
  ];

  return (
    <section
      id="services"
      className="cv-auto py-16 sm:py-24 relative overflow-hidden bg-canvas text-ink border-t border-border-hairline scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        {/* Centered Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-xl mx-auto space-y-2.5"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.12em] uppercase text-accent-ink font-sans">
            <SparkleStar className="w-3 h-3 shrink-0" />
            <span>{isAr ? 'خدماتي' : 'Services'}</span>
          </span>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-[-0.02em] leading-[1.16] text-ink">
            {isAr ? (
              'ماذا أقدم لكم؟'
            ) : (
              <>
                What can I <span className="italic font-medium text-accent">build for you?</span>
              </>
            )}
          </h2>

          <p className="text-sm sm:text-base text-ink-muted leading-relaxed font-sans">
            {isAr
              ? 'حلول برمجية مخصّصة تلبي احتياجات مشروعك'
              : 'Tailored engineering solutions designed around your product goals'}
          </p>
        </motion.div>

        {/* 3 Equal-Height Centered Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {services.map((service, idx) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 34, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: idx * 0.11, ease: [0.16, 1, 0.3, 1] }}
              className="group h-full rounded-[1.75rem] bg-surface border border-border-hairline p-7 sm:p-8 text-center flex flex-col items-center justify-start gap-4 shadow-[0_14px_34px_-22px_rgba(35,24,41,0.14)] hover:border-accent/40 hover:shadow-[0_22px_48px_-20px_rgba(95,60,94,0.2)] hover:-translate-y-1.5 transition-all duration-300"
            >
              <div
                className={`w-14 h-14 rounded-2xl ${service.iconBg} flex items-center justify-center shadow-sm shrink-0 transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-rotate-3`}
              >
                {service.icon}
              </div>

              <h3 className="font-display text-base sm:text-lg font-bold text-ink leading-snug">
                {service.title}
              </h3>

              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed font-sans max-w-[28ch]">
                {service.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
