'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { Bot, Cpu, Layout, Server } from 'lucide-react';
import { EditorialSectionHeader } from '@/components/common/EditorialSectionHeader';
import { Dictionary, SkillsData } from '@/lib/schemas';
import { SkillDetail } from './types';

const SkillInspectorModal = dynamic(
  () => import('./SkillInspectorModal').then(mod => mod.SkillInspectorModal),
  { ssr: false }
);

interface SkillsSectionProps {
  lang: 'ar' | 'en';
  dict: Dictionary;
  skillsData: SkillsData;
}

interface DomainMeta {
  nameAr: string;
  nameEn: string;
  missionAr: string;
  missionEn: string;
  tone: 'accent' | 'live';
  icon: React.ReactNode;
}

const DOMAIN_META: Record<number, DomainMeta> = {
  0: {
    nameAr: 'الذكاء الاصطناعي وهندسة الوكلاء',
    nameEn: 'AI & Agentic Engineering',
    missionAr: 'استدعاء أدوات مهيّكلة ودمج نماذج المحادثة داخل الأنظمة.',
    missionEn: 'Structured tool calling and production LLM integration.',
    tone: 'accent',
    icon: <Bot className="w-4 h-4" aria-hidden="true" />,
  },
  1: {
    nameAr: 'تطوير الواجهات وتجربة المستخدم',
    nameEn: 'Modern Frontend & UX',
    missionAr: 'واجهات سريعة ومتجاوبة بدعم أصيل للعربية RTL والإنجليزية.',
    missionEn: 'Fast, responsive UIs with native Arabic RTL & English LTR.',
    tone: 'live',
    icon: <Layout className="w-4 h-4" aria-hidden="true" />,
  },
  2: {
    nameAr: 'الباك إند وقواعد البيانات',
    nameEn: 'Backend & Databases',
    missionAr: 'واجهات برمجية آمنة ومعاملات بيانات محمية من التضارب.',
    missionEn: 'Resilient APIs and concurrency-safe relational databases.',
    tone: 'live',
    icon: <Server className="w-4 h-4" aria-hidden="true" />,
  },
  3: {
    nameAr: 'معمارية النظم وجودة الكود',
    nameEn: 'Systems & Clean Architecture',
    missionAr: 'طبقات منظّمة وكود نظيف سهل الصيانة والتوسع.',
    missionEn: 'Modular layers and maintainable, scalable codebases.',
    tone: 'accent',
    icon: <Cpu className="w-4 h-4" aria-hidden="true" />,
  },
};

export const SkillsSection: React.FC<SkillsSectionProps> = ({ lang, dict, skillsData }) => {
  const isAr = lang === 'ar';
  const [inspectingSkill, setInspectingSkill] = useState<SkillDetail | null>(null);

  const skillsByCategory = useMemo(() => {
    const grouped: Record<number, SkillDetail[]> = { 0: [], 1: [], 2: [], 3: [] };
    skillsData.forEach((categoryGroup, catIdx) => {
      const target = (grouped[catIdx] ??= []);
      categoryGroup.skills.forEach(skill => {
        target.push({
          id: skill.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          name: skill.name,
          categoryIdx: catIdx,
          categoryName: categoryGroup.category,
          level: skill.level || 'Advanced',
          levelAr: skill.levelAr || 'متقدم',
          percent: skill.percent || 90,
          highlight: skill.highlight ?? true,
          application: skill.application || {
            ar: 'مطبق في المشاريع والأنظمة الحية',
            en: 'Applied in active production systems',
          },
          role: {
            ar: 'مكون أساسي داخل معمارية النظام لضمان الموثوقية والأداء.',
            en: 'Core building block delivering speed and resilience.',
          },
          runtime: 'Production Standard Runtime',
          benchmark: 'High Performance Certified',
          codeSnippet: `// ${skill.name} Implementation Spec\nexport const config = { enabled: true, version: 'production' };`,
          codeLang: 'typescript',
          bulletPoints: {
            ar: [
              'مطبق وفق أعلى المعايير الهندسية الحديثة',
              'خاضع للاختبار والمراجعة البرمجية الدقيقة',
              'مرتبط بمشاريع حية معتمدة',
            ],
            en: [
              'Implemented following modern engineering standards',
              'Subjected to strict regression testing and code reviews',
              'Deployed across audited live systems',
            ],
          },
        });
      });
    });
    return grouped;
  }, [skillsData]);

  return (
    <section
      id="skills"
      className="py-14 sm:py-20 relative overflow-hidden bg-canvas text-ink border-t border-border-hairline scroll-mt-24"
    >
      <div
        className="absolute inset-0 bg-dot-grid opacity-15 pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-9 sm:space-y-11">
        <EditorialSectionHeader
          index="03"
          eyebrow={dict.skills.badge}
          titleLead={isAr ? 'المهارات' : 'Engineering'}
          titleAccent={isAr ? 'والمعمارية الهندسية.' : 'craft.'}
          subtitle={
            isAr
              ? 'خلاصة الأدوات والمنهجيات التي أبني بها مشاريعي بهدوء واتزان.'
              : 'The focused stack and architecture practices behind my live systems.'
          }
        />

        {/* Soft 2×2 Editorial Capability Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch">
          {Object.entries(DOMAIN_META).map(([idxStr, meta]) => {
            const idx = parseInt(idxStr, 10);
            const domainSkills = skillsByCategory[idx] || [];
            const isLive = meta.tone === 'live';

            return (
              <motion.article
                key={idx}
                initial={{ opacity: 0, y: 28, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col gap-4 rounded-2xl bg-surface/90 border border-border-hairline/85 p-5 sm:p-6 shadow-[0_8px_24px_-20px_rgba(35,24,41,0.16)] hover:border-accent-border hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-20px_rgba(95,60,94,0.2)] transition-all duration-300"
              >
                {/* Quiet Single-Line Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 hover:scale-105 ${
                        isLive ? 'bg-lime-soft text-live' : 'bg-accent-soft text-accent'
                      }`}
                    >
                      {meta.icon}
                    </div>
                    <h3 className="text-[15px] sm:text-base font-bold text-ink font-display leading-snug">
                      {isAr ? meta.nameAr : meta.nameEn}
                    </h3>
                  </div>

                  <span
                    className="text-[11px] font-mono text-ink-muted shrink-0 pt-1"
                    aria-label={`${domainSkills.length} ${dict.skills.skillsCount}`}
                  >
                    {String(domainSkills.length).padStart(2, '0')}
                  </span>
                </div>

                {/* Soft One-Line Summary */}
                <p className="text-xs sm:text-[13px] text-ink-muted leading-relaxed">
                  {isAr ? meta.missionAr : meta.missionEn}
                </p>

                {/* Tactile Soft Skill Pills */}
                <div className="flex flex-wrap gap-2 pt-1 mt-auto">
                  {domainSkills.map(skill => (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => setInspectingSkill(skill)}
                      title={isAr ? skill.application.ar : skill.application.en}
                      aria-label={isAr ? `عرض تفاصيل ${skill.name}` : `View ${skill.name} details`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-canvas/85 hover:bg-accent-soft border border-border-hairline/90 hover:border-accent-border px-3.5 py-1.5 text-xs font-medium text-ink-secondary hover:text-accent-ink hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          isLive ? 'bg-live/60' : 'bg-accent/60'
                        }`}
                        aria-hidden="true"
                      />
                      <span dir="ltr">{skill.name}</span>
                    </button>
                  ))}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      <SkillInspectorModal
        skill={inspectingSkill}
        onClose={() => setInspectingSkill(null)}
        isAr={isAr}
      />
    </section>
  );
};
