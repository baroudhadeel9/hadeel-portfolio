'use client';

import React, { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { Cpu, Workflow, Award, Zap, ShieldCheck } from 'lucide-react';
import { SkillDetail } from './types';
import { skillDetailsMap } from '@/data/skills/skillDetailsData';
import { Dictionary, SkillsData } from '@/lib/schemas';
import { SkillsBento } from './SkillsVariants';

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

  // Close modal on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInspectingSkill(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Compile full skill items list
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
            en: 'Applied in active production systems'
          },
          role: spec.role || {
            ar: 'مكون أساسي داخل معمارية النظام لضمان الموثوقية والأداء.',
            en: 'Core building block delivering speed and resilience.'
          },
          runtime: spec.runtime || 'Production Standard Runtime',
          benchmark: spec.benchmark || 'High Performance Certified',
          projectLink: spec.projectLink,
          codeSnippet: spec.codeSnippet || `// ${skill.name} Implementation Spec\nexport const config = { enabled: true, version: 'production' };`,
          codeLang: spec.codeLang || 'typescript',
          bulletPoints: spec.bulletPoints || {
            ar: [
              'مطبق وفق أعلى المعايير الهندسية الحديثة',
              'خاضع للاختبار والمراجعة البرمجية الدقيقة',
              'مرتبط بمشاريع حية معتمدة'
            ],
            en: [
              'Implemented following modern engineering standards',
              'Subjected to strict regression testing and code reviews',
              'Deployed across audited live systems'
            ]
          }
        });
      });
    });
    return list;
  }, [skillsData]);

  // Group skills by category index
  const skillsByCategory = useMemo(() => {
    const grouped: Record<number, SkillDetail[]> = { 0: [], 1: [], 2: [], 3: [] };
    allSkills.forEach(skill => {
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
      className="py-12 sm:py-14 relative overflow-hidden bg-[#f8fafc] text-slate-900 selection:bg-indigo-600 selection:text-white scroll-mt-24"
    >
      {/* Subtle Dot Grid Background */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-30 -z-0"
        style={{
          backgroundImage: 'radial-gradient(circle, #cbd5e1 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse 65% 55% at 50% 35%, #000 60%, transparent 100%)'
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6 sm:space-y-7">
        
        {/* Compact Section Header with Scroll Reveal */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto space-y-2.5"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200/90 text-indigo-700 text-xs font-semibold shadow-2xs font-ibm">
            <Workflow className="w-3.5 h-3.5 text-indigo-600" />
            <span>{dict.skills.badge}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight font-tajawal">
            {dict.skills.title}
          </h2>

          <p className="text-slate-700 text-xs sm:text-sm leading-relaxed font-ibm max-w-xl mx-auto">
            {isAr
              ? 'معمارية متكاملة تربط واجهات الـ Next.js بالذكاء الاصطناعي وخوادم Laravel وقواعد بيانات Supabase في بيئة إنتاجية حقيقية.'
              : 'End-to-end full-stack architecture linking Next.js clients, AI agents, Laravel APIs, and Supabase cloud DB.'}
          </p>

          {/* Compact 1-line Credibility Pills */}
          <div className="pt-1.5 flex flex-wrap items-center justify-center gap-2 font-ibm text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-800 shadow-2xs">
              <Zap className="w-3 h-3 text-indigo-600" />
              <strong className="text-slate-900">18+</strong>
              <span>{isAr ? 'تقنية معتمدة' : 'Verified Tools'}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-800 shadow-2xs">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              <strong className="text-slate-900">100%</strong>
              <span>{isAr ? 'مشاريع حية: EduHub & Coach Space' : 'Live: EduHub & Coach Space'}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-800 shadow-2xs">
              <Award className="w-3 h-3 text-amber-600" />
              <strong className="text-slate-900">320+</strong>
              <span>{isAr ? 'ساعة تدريب هندسي موثق' : 'Accredited Hours'}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-800 shadow-2xs">
              <Cpu className="w-3 h-3 text-sky-600" />
              <strong className="text-slate-900">{isAr ? 'هندسة حاسوب' : 'Computer Eng.'}</strong>
              <span className="text-slate-600">{isAr ? 'جامعة الأزهر' : 'Al-Azhar'}</span>
            </span>
          </div>
        </motion.div>

        <SkillsBento
          isAr={isAr}
          groups={[0, 1, 2, 3].map((i) => skillsByCategory[i] || [])}
          categoryNames={skillsData.map((c) => c.category)}
          onInspect={setInspectingSkill}
        />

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
