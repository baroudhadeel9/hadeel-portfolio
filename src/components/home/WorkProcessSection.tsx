'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, FileText, Code2, Rocket, ChevronLeft, ChevronRight } from 'lucide-react';

interface WorkProcessSectionProps {
  lang: 'ar' | 'en';
}

interface ProcessStep {
  num: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  icon: React.ReactNode;
  tone: 'lime' | 'plum';
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    num: '01',
    titleAr: 'الاستشارة واللقاء الأول',
    titleEn: 'Discovery & Kickoff',
    descAr: 'جلسة سريعة لمناقشة فكرة مشروعك، الأهداف، وتحديد المتطلبات الأساسية.',
    descEn: 'A focused session to align on your product idea, goals, and core requirements.',
    icon: <MessageCircle className="w-3.5 h-3.5 text-live" aria-hidden="true" />,
    tone: 'lime',
  },
  {
    num: '02',
    titleAr: 'التحليل والتخطيط التقني',
    titleEn: 'Technical Planning',
    descAr: 'دراسة التقنيات الأنسب، تحديد نطاق العمل، وتقديم جدول زمني واضح.',
    descEn: 'Selecting the ideal stack, scoping deliverables, and mapping a clear timeline.',
    icon: <FileText className="w-3.5 h-3.5 text-accent" aria-hidden="true" />,
    tone: 'plum',
  },
  {
    num: '03',
    titleAr: 'التطوير والبرمجة',
    titleEn: 'Design & Engineering',
    descAr: 'برمجة الواجهات والأنظمة، ومشاركتك التقدم دورياً عبر رابط تجريبي.',
    descEn: 'Engineering interfaces and systems with regular progress previews.',
    icon: <Code2 className="w-3.5 h-3.5 text-live" aria-hidden="true" />,
    tone: 'lime',
  },
  {
    num: '04',
    titleAr: 'الاختبار والإطلاق',
    titleEn: 'Testing & Launch',
    descAr: 'فحص الأداء والتوافقية، إطلاق المشروع رسمياً، وضمان المتابعة والدعم.',
    descEn: 'Quality and performance verification, smooth launch, and follow-up support.',
    icon: <Rocket className="w-3.5 h-3.5 text-accent" aria-hidden="true" />,
    tone: 'plum',
  },
];

export const WorkProcessSection: React.FC<WorkProcessSectionProps> = ({ lang }) => {
  const isAr = lang === 'ar';
  const StepArrow = isAr ? ChevronLeft : ChevronRight;

  return (
    <section
      id="process"
      className="cv-auto py-16 sm:py-24 relative overflow-hidden bg-surface text-ink border-t border-border-hairline scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14 sm:space-y-16">
        {/* Centered Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto space-y-3"
        >
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.1em] text-live font-sans">
            <span className="w-1.5 h-1.5 rounded-full bg-live shrink-0" aria-hidden="true" />
            <span>{isAr ? 'آلية العمل' : 'Process'}</span>
          </span>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.02em] leading-[1.16] text-ink">
            {isAr ? (
              'كيف يبدأ العمل؟'
            ) : (
              <>
                How does it <span className="italic font-medium text-accent">work?</span>
              </>
            )}
          </h2>

          <p className="text-sm sm:text-base text-ink-muted leading-relaxed font-sans">
            {isAr
              ? 'أربع خطوات بسيطة ومدروسة من الجلسة الأولى وحتى إطلاق مشروعك.'
              : 'Four simple, structured steps from our first conversation to launch day.'}
          </p>
        </motion.div>

        {/* 4 Connected Horizontal Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-8 lg:gap-6">
          {PROCESS_STEPS.map((step, idx) => {
            const isLime = step.tone === 'lime';
            const hasConnector = idx < PROCESS_STEPS.length - 1;

            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 28, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex flex-col items-center text-center"
              >
                {/* Dashed Connector Line + Arrowhead between circles (Desktop) */}
                {hasConnector && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ scaleX: 0, opacity: 0 }}
                    whileInView={{ scaleX: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.55,
                      delay: idx * 0.12 + 0.18,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="hidden lg:flex items-center absolute top-8 start-[calc(50%+2.6rem)] end-[calc(-50%+2.2rem)] origin-left rtl:origin-right pointer-events-none z-0"
                  >
                    <div className="flex-1 border-t border-dashed border-border-strong" />
                    <StepArrow className="w-3.5 h-3.5 text-border-strong -ms-1.5 shrink-0" />
                  </motion.div>
                )}

                {/* Numbered Circle Badge with Corner Mini-Icon */}
                <div className="relative z-10 mb-5">
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center font-mono text-base font-bold border transition-transform duration-200 hover:scale-105 ${
                      isLime
                        ? 'bg-lime-soft border-lime-border text-ink'
                        : 'bg-accent-soft border-accent-border text-accent-ink'
                    }`}
                  >
                    {step.num}
                  </div>
                  <span
                    aria-hidden="true"
                    className={`w-7 h-7 rounded-full flex items-center justify-center border-2 border-surface shadow-xs absolute -top-1 -end-1 ${
                      isLime ? 'bg-lime-soft' : 'bg-accent-soft'
                    }`}
                  >
                    {step.icon}
                  </span>
                </div>

                <h3 className="font-display text-base sm:text-lg font-bold text-ink leading-snug mb-2">
                  {isAr ? step.titleAr : step.titleEn}
                </h3>

                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed font-sans max-w-[26ch]">
                  {isAr ? step.descAr : step.descEn}
                </p>

                {/* Subtle Vertical Connector Stem (Mobile Single-Column Flow) */}
                {hasConnector && (
                  <div
                    aria-hidden="true"
                    className="sm:hidden h-6 border-s border-dashed border-border-strong mt-4 -mb-6"
                  />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
