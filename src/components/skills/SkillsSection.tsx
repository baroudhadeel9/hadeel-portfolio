'use client';

import React, { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { Cpu, Bot, Layout, Server, ArrowUpRight, Briefcase, ExternalLink } from 'lucide-react';
import { EditorialSectionHeader } from '@/components/common/EditorialSectionHeader';
import { SkillDetail } from './types';
import { skillDetailsMap } from '@/data/skills/skillDetailsData';
import { SpotlightCard } from '@/components/common/SpotlightCard';
import { Dictionary, SkillsData } from '@/lib/schemas';

const SkillInspectorModal = dynamic(
  () => import('./SkillInspectorModal').then((mod) => mod.SkillInspectorModal),
  { ssr: false }
);

interface SkillsSectionProps {
  lang: 'ar' | 'en';
  dict: Dictionary;
  skillsData: SkillsData;
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({ lang, dict, skillsData }) => {
  const isAr = lang === 'ar';
  const [inspectingSkill, setInspectingSkill] = useState<SkillDetail | null>(null);

  const categoryMeta: Record<
    number,
    {
      nameAr: string;
      nameEn: string;
      missionAr: string;
      missionEn: string;
      icon: React.ReactNode;
    }
  > = {
    0: {
      nameAr: 'الذكاء الاصطناعي وهندسة الوكلاء',
      nameEn: 'AI & Agentic Engineering',
      missionAr: 'استدعاء دوال مهيكلة (Tool Calling) والربط مع النماذج التوليدية',
      missionEn: 'Structured agentic tool use & client/server LLM pipelines',
      icon: <Bot className="w-5 h-5 text-accent" aria-hidden="true" />,
    },
    1: {
      nameAr: 'تطوير الواجهات وتجربة المستخدم',
      nameEn: 'Modern Frontend & UX',
      missionAr: 'تصيير فوري خفيف (180ms TTFB) مع دعم أصيل لـ RTL والـ Dark/Light',
      missionEn: 'React Server Components, Partial Pre-rendering & dynamic i18n',
      icon: <Layout className="w-5 h-5 text-accent" aria-hidden="true" />,
    },
    2: {
      nameAr: 'الباك إند وقواعد البيانات السحابية',
      nameEn: 'Backend & Cloud Databases',
      missionAr: 'قفل تشاؤمي لمنع تضارب الحجوزات مع حماية الصفوف RLS',
      missionEn: 'Concurrency-safe pessimistic locking & Row Level Security',
      icon: <Server className="w-5 h-5 text-accent" aria-hidden="true" />,
    },
    3: {
      nameAr: 'معمارية النظم وهندسة البرمجيات',
      nameEn: 'Systems & Clean Architecture',
      missionAr: 'فصل صارم بين الطبقات ومبادئ SOLID ومعمارية قابلة للتوسع',
      missionEn: 'High cohesion, loose coupling, and audited CodeMap engineering',
      icon: <Cpu className="w-5 h-5 text-accent" aria-hidden="true" />,
    },
  };

  const allSkills: SkillDetail[] = useMemo(() => {
    const list: SkillDetail[] = [];
    skillsData.forEach((categoryGroup, catIdx) => {
      categoryGroup.skills.forEach((skill) => {
        const spec = skillDetailsMap[skill.name] || {};
        list.push({
          id: spec.id || skill.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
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
          role: spec.role || {
            ar: 'مكون أساسي داخل معمارية النظام لضمان الموثوقية والأداء.',
            en: 'Core building block delivering speed and resilience.',
          },
          runtime: spec.runtime || 'Production Standard Runtime',
          benchmark: spec.benchmark || 'High Performance Certified',
          projectLink: spec.projectLink,
          codeSnippet:
            spec.codeSnippet ||
            `// ${skill.name} Implementation Spec\nexport const config = { enabled: true, version: 'production' };`,
          codeLang: spec.codeLang || 'typescript',
          bulletPoints: spec.bulletPoints || {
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
    return list;
  }, [skillsData]);

  const skillsByCategory = useMemo(() => {
    const grouped: Record<number, SkillDetail[]> = { 0: [], 1: [], 2: [], 3: [] };
    allSkills.forEach((skill) => {
      const group = grouped[skill.categoryIdx];
      if (group) {
        group.push(skill);
      }
    });
    return grouped;
  }, [allSkills]);

  return (
    <section
      id="skills"
      className="py-20 sm:py-28 relative overflow-hidden bg-surface text-ink border-t border-border-hairline scroll-mt-24"
    >
      {/* Subtle Shared CSS Dot Grid Background */}
      <div className="absolute inset-0 bg-dot-grid opacity-20 pointer-events-none -z-0" aria-hidden="true" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10 sm:space-y-12">
        {/* Editorial Chapter 03 Header */}
        <EditorialSectionHeader
          index="03"
          eyebrow={dict.skills.badge}
          titleLead={isAr ? 'المهارات' : 'Engineering'}
          titleAccent={isAr ? 'والمعمارية الهندسية.' : 'craft.'}
          subtitle={
            isAr
              ? 'معمارية متكاملة تربط واجهات Next.js بالذكاء الاصطناعي وخوادم Laravel وقواعد بيانات Supabase في بيئة إنتاجية حقيقية.'
              : 'End-to-end architecture connecting Next.js clients, AI agents, Laravel APIs, and Supabase cloud databases in production.'
          }
        />

        {/* Verified Practical Experience Strip (TAQAT / CodeMap 2026) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.45 }}
          className="rounded-[1.75rem] border border-accent-border bg-accent-soft/55 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans"
        >
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-accent text-canvas flex items-center justify-center shrink-0 shadow-xs">
              <Briefcase className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-accent-ink">
                  {isAr ? 'خبرة عملية موثقة' : 'Practical Experience'}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-surface border border-border-hairline text-[11px] font-mono text-ink-secondary">
                  {isAr ? 'يوليو – نوفمبر 2026' : 'Jul – Nov 2026'}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-ink font-display leading-snug">
                {isAr
                  ? 'متدربة تطوير واجهات أمامية — طاقات (برنامج CodeMap 2026)'
                  : 'Front-End Developer Intern — TAQAT (CodeMap 2026)'}
              </h3>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                {isAr
                  ? '144 ساعة تدريبية عملية في هندسة الواجهات، معمارية البرمجيات القابلة للتوسع، وتنظيم الشيفرة.'
                  : '144 accredited hours focused on front-end architecture, clean code organization, and scalable systems.'}
              </p>
            </div>
          </div>

          <a
            href="https://taqat.academy/verify/TQ-2026-00639"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-surface hover:bg-lime-soft border border-border-hairline hover:border-lime-border text-ink text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors shrink-0 self-start md:self-center shadow-2xs"
          >
            <span>{isAr ? 'تحقق من الاعتماد' : 'Verify Credential'}</span>
            <ExternalLink className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
          </a>
        </motion.div>

        {/* 4-Domain Architectural Bento Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-stretch">
          {Object.entries(categoryMeta).map(([idxStr, meta]) => {
            const idx = parseInt(idxStr, 10);
            const domainSkills = skillsByCategory[idx] || [];

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="h-full"
              >
                <SpotlightCard className="h-full rounded-[1.75rem] border border-border-hairline bg-canvas p-5 sm:p-6 shadow-[0_14px_36px_-22px_rgba(35,24,41,0.12)] hover:shadow-[0_22px_48px_-20px_rgba(95,60,94,0.2)] hover:border-accent/35 transition-all">
                  {/* Domain Header */}
                  <div className="space-y-3 pb-4 border-b border-border-hairline">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-accent-soft border border-accent-border flex items-center justify-center shrink-0">
                          {meta.icon}
                        </div>
                        <div className="min-w-0">
                          <span className="text-[11px] font-mono font-bold text-accent-ink block leading-none mb-1">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <h3 className="text-base sm:text-lg font-bold text-ink font-display leading-snug">
                            {isAr ? meta.nameAr : meta.nameEn}
                          </h3>
                        </div>
                      </div>

                      <span className="text-xs font-mono font-semibold text-ink-muted bg-surface px-2.5 py-1 rounded-full border border-border-hairline shrink-0">
                        {domainSkills.length} {dict.skills.skillsCount}
                      </span>
                    </div>

                    {/* Architectural Mission Callout */}
                    <p className="text-xs text-ink-secondary bg-surface px-3.5 py-2.5 rounded-xl border border-border-hairline border-s-2 border-s-accent font-sans leading-relaxed">
                      {isAr ? meta.missionAr : meta.missionEn}
                    </p>
                  </div>

                  {/* Interactive Stack Items */}
                  <div className="space-y-1.5 mt-3 font-sans flex-1">
                    {domainSkills.map((skill) => (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => setInspectingSkill(skill)}
                        aria-label={
                          isAr
                            ? `عرض تفاصيل ${skill.name}`
                            : `View ${skill.name} details`
                        }
                        className="w-full min-h-[56px] py-3 px-3 rounded-2xl border border-transparent hover:border-border-hairline hover:bg-surface text-start flex items-center justify-between gap-3 group transition-all cursor-pointer"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <span className="block text-xs sm:text-sm font-bold text-ink group-hover:text-accent transition-colors font-display">
                            {skill.name}
                          </span>
                          <p className="text-xs text-ink-muted font-medium leading-snug">
                            {isAr ? skill.application.ar : skill.application.en}
                          </p>
                        </div>

                        <div
                          className="w-8 h-8 rounded-xl bg-surface group-hover:bg-accent group-hover:text-canvas text-ink-secondary flex items-center justify-center transition-colors border border-border-hairline group-hover:border-accent shrink-0"
                          aria-hidden="true"
                        >
                          <ArrowUpRight className="w-4 h-4 rtl:-scale-x-100" />
                        </div>
                      </button>
                    ))}
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Modular Skill Inspector Modal */}
      <SkillInspectorModal
        skill={inspectingSkill}
        onClose={() => setInspectingSkill(null)}
        isAr={isAr}
      />
    </section>
  );
};
