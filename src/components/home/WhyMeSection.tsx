'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { SparkleStar } from '@/components/common/BrandMonogram';
import { WhyMeIllustration } from './WhyMeIllustration';

interface WhyMeSectionProps {
  lang: 'ar' | 'en';
}

export const WhyMeSection: React.FC<WhyMeSectionProps> = ({ lang }) => {
  const isAr = lang === 'ar';

  const pillars = isAr
    ? ['أداء سريع وتجاوب كامل', 'كود نظيف وقابل للتوسع', 'دقة في كل تفصيلة']
    : ['Fast & Responsive', 'Clean & Scalable Code', 'Pixel-Perfect Craft'];

  return (
    <section
      id="why-me"
      className="py-20 sm:py-28 relative overflow-hidden bg-surface text-ink border-t border-border-hairline scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14 sm:space-y-16">
        {/* Centered Editorial Title */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto space-y-3"
        >
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.8rem] font-bold tracking-[-0.02em] leading-[1.16] text-ink">
            {isAr ? (
              'لماذا العمل معي؟'
            ) : (
              <>
                Why work <span className="italic font-medium text-accent">with me?</span>
              </>
            )}
          </h2>
          <p className="text-sm sm:text-base text-ink-muted leading-relaxed font-sans">
            {isAr
              ? 'أجمع بين دقة هندسة الأنظمة وسلاسة التصميم لتقديم منتجات رقمية متكاملة.'
              : 'Combining systems engineering discipline with refined interface craft for reliable digital products.'}
          </p>
        </motion.div>

        {/* Two-Column "Who am I?" Story + Branded Illustration */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Narrative Column (Right in Arabic RTL, Left in English LTR) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-5 text-center lg:text-start order-2 lg:order-1"
          >
            <div className="inline-flex items-center gap-2">
              <SparkleStar className="w-3.5 h-3.5 shrink-0" />
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-ink">
                {isAr ? 'من أنا؟' : 'Who am I?'}
              </h3>
            </div>

            <div className="space-y-4 text-sm sm:text-base text-ink-secondary leading-[1.85] font-sans max-w-xl mx-auto lg:mx-0">
              <p>
                {isAr
                  ? 'أصمّم وأبني واجهات مستخدم تفاعلية ومستجيبة، مع اهتمام حقيقي بتجربة المستخدم، السرعة، وسهولة الاستخدام على مختلف الشاشات.'
                  : 'I design and engineer interactive, responsive user interfaces with a genuine focus on usability, speed, and clarity across every device.'}
              </p>
              <p>
                {isAr
                  ? 'أحرص على تحويل التصميم إلى كود نظيف ومنظّم يمنح كل مشروع طابعاً هادئاً وموثوقاً بدقة عالية في كل تفصيلة (pixel-perfect).'
                  : 'I translate design systems into clean, maintainable code that gives every product a calm, dependable, pixel-perfect finish.'}
              </p>
            </div>

            {/* Subtle Value Pillars */}
            <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              {pillars.map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-canvas border border-border-hairline text-xs font-semibold text-ink font-sans"
                >
                  <Check className="w-3.5 h-3.5 text-live shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </span>
              ))}
            </div>
          </motion.div>

          {/* Illustration Column (Left in Arabic RTL, Right in English LTR) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex justify-center order-1 lg:order-2"
          >
            <WhyMeIllustration />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
