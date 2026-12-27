'use client';

import React, { useState } from 'react';
import { Sparkles, Check, ArrowUpRight, RotateCcw } from 'lucide-react';

export interface PrefillContactPayload {
  projectType: 'web-app' | 'saas' | 'ai-agent' | 'consulting';
  message: string;
}

interface AgentProjectScoperProps {
  isAr: boolean;
  onApplyToForm: (payload: PrefillContactPayload) => void;
}

const PROJECT_TYPES: {
  id: PrefillContactPayload['projectType'];
  ar: string;
  en: string;
  stack: string;
  weeks: string;
}[] = [
  {
    id: 'web-app',
    ar: 'موقع / تطبيق ويب متكامل',
    en: 'Full-Stack Web App',
    stack: 'Next.js 16 · React 19 · Tailwind CSS · TypeScript',
    weeks: '2–3',
  },
  {
    id: 'saas',
    ar: 'منصة تعليمية / SaaS',
    en: 'LMS / SaaS Platform',
    stack: 'Next.js 16 · Laravel 11 API · PostgreSQL · Auth',
    weeks: '3–5',
  },
  {
    id: 'ai-agent',
    ar: 'دمج ذكاء اصطناعي وأتمتة',
    en: 'AI Agent & Automation',
    stack: 'Next.js 16 · LLM Tool Calling · Zod · APIs',
    weeks: '2–4',
  },
  {
    id: 'consulting',
    ar: 'تحسين أداء / مراجعة كود',
    en: 'Performance & Code Audit',
    stack: 'Core Web Vitals · WCAG · Architecture Review',
    weeks: '1–2',
  },
];

const FEATURE_OPTIONS = [
  { id: 'bilingual', ar: 'عربي / إنجليزي (RTL/LTR)', en: 'Bilingual AR/EN (RTL/LTR)' },
  { id: 'dashboard', ar: 'لوحة تحكم وصلاحيات', en: 'Admin Dashboard & Roles' },
  { id: 'booking', ar: 'حجوزات أو طلبات مباشرة', en: 'Bookings / Orders Flow' },
  { id: 'seo', ar: 'تحسين SEO وسرعة', en: 'SEO & Speed Optimization' },
];

const TIMELINES = [
  { id: 'urgent', ar: 'عاجل (2–3 أسابيع)', en: 'Fast-track (2–3 weeks)' },
  { id: 'normal', ar: 'متوازن (3–5 أسابيع)', en: 'Balanced (3–5 weeks)' },
  { id: 'flexible', ar: 'مرن (حسب النطاق)', en: 'Flexible (scope-based)' },
];

/**
 * Interactive guided project scoper that recommends a real verified stack
 * and auto-fills the portfolio contact form via a custom DOM event.
 */
export const AgentProjectScoper: React.FC<AgentProjectScoperProps> = ({ isAr, onApplyToForm }) => {
  const [selectedType, setSelectedType] = useState<PrefillContactPayload['projectType']>('web-app');
  const [features, setFeatures] = useState<string[]>(['bilingual', 'seo']);
  const [timeline, setTimeline] = useState<string>('normal');

  const typeMeta = PROJECT_TYPES.find(t => t.id === selectedType) ?? PROJECT_TYPES[0]!;
  const timelineMeta = TIMELINES.find(t => t.id === timeline) ?? TIMELINES[1]!;

  const toggleFeature = (id: string) => {
    setFeatures(prev => (prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]));
  };

  const handleApply = () => {
    const pickedFeatures = FEATURE_OPTIONS.filter(f => features.includes(f.id))
      .map(f => (isAr ? f.ar : f.en))
      .join(isAr ? '، ' : ', ');

    const message = isAr
      ? `مرحباً م. هديل،\nأرغب في تنفيذ: ${typeMeta.ar}.\n\n• المتطلبات الرئيسية: ${pickedFeatures || 'تُحدد في الجلسة الأولى'}\n• الإطار الزمني المفضّل: ${timelineMeta.ar}\n• المعمارية المقترحة من الوكيل الذكي: ${typeMeta.stack}\n\n(يرجى إضافة أي تفاصيل إضافية عن فكرتك هنا)`
      : `Hello Eng. Hadeel,\nI’m interested in building: ${typeMeta.en}.\n\n• Key needs: ${pickedFeatures || 'To be finalized on kickoff'}\n• Preferred timeline: ${timelineMeta.en}\n• Suggested stack: ${typeMeta.stack}\n\n(Add any extra details about your product here)`;

    onApplyToForm({ projectType: selectedType, message });
  };

  return (
    <div className="space-y-4 font-sans text-xs">
      <div className="p-3.5 rounded-2xl bg-surface border border-border-hairline space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-accent-ink">
          <Sparkles className="w-3.5 h-3.5 text-live" aria-hidden="true" />
          <span>{isAr ? 'مخطّط المشروع الذكي' : 'Interactive Project Scoper'}</span>
        </div>
        <p className="text-[11px] text-ink-muted leading-relaxed">
          {isAr
            ? 'اختر المواصفات ليقترح الوكيل المعمارية الأنسب ويعبّئ نموذج التواصل تلقائياً.'
            : 'Select your goals and I’ll draft the stack & pre-fill the contact form for you.'}
        </p>
      </div>

      {/* Step 1: Type */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold text-ink">
          {isAr ? '1. نوع المشروع' : '1. Project Type'}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {PROJECT_TYPES.map(item => {
            const active = selectedType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedType(item.id)}
                className={`min-h-[38px] px-3 py-2 rounded-xl border text-start text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-accent text-canvas border-accent shadow-2xs'
                    : 'bg-surface text-ink-secondary border-border-hairline hover:border-accent-border'
                }`}
              >
                {isAr ? item.ar : item.en}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Features */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold text-ink">
          {isAr ? '2. المتطلبات الأساسية' : '2. Key Requirements'}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FEATURE_OPTIONS.map(feat => {
            const active = features.includes(feat.id);
            return (
              <button
                key={feat.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleFeature(feat.id)}
                className={`min-h-[34px] px-2.5 py-1 rounded-full border text-[11px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  active
                    ? 'bg-lime-soft text-ink border-lime-border font-semibold'
                    : 'bg-surface text-ink-muted border-border-hairline hover:text-ink'
                }`}
              >
                {active && <Check className="w-3 h-3 text-live shrink-0" aria-hidden="true" />}
                <span>{isAr ? feat.ar : feat.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 3: Timeline */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold text-ink">
          {isAr ? '3. الجدول الزمني المفضّل' : '3. Target Timeline'}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TIMELINES.map(item => {
            const active = timeline === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTimeline(item.id)}
                className={`min-h-[34px] px-3 py-1 rounded-xl border text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#3c1e45] text-canvas border-[#3c1e45]'
                    : 'bg-surface text-ink-secondary border-border-hairline hover:border-accent-border'
                }`}
              >
                {isAr ? item.ar : item.en}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Blueprint Output */}
      <div className="p-3.5 rounded-2xl bg-accent-soft/60 border border-accent-border space-y-2">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold text-accent-ink">
            {isAr ? 'المعمارية المقترحة' : 'Recommended Blueprint'}
          </span>
          <span className="font-mono text-ink font-semibold">
            {isAr ? `~${typeMeta.weeks} أسابيع` : `~${typeMeta.weeks} wks`}
          </span>
        </div>
        <p dir="ltr" className="font-mono text-[11px] text-ink leading-relaxed">
          {typeMeta.stack}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={handleApply}
          className="min-h-[42px] flex-1 px-4 py-2 rounded-xl bg-live hover:bg-[#4f6824] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
        >
          <span>{isAr ? 'تعبئة نموذج التواصل تلقائياً' : 'Auto-fill Contact Form'}</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => {
            setSelectedType('web-app');
            setFeatures(['bilingual', 'seo']);
            setTimeline('normal');
          }}
          aria-label={isAr ? 'إعادة ضبط الاختيارات' : 'Reset brief'}
          className="w-10 h-10 rounded-xl bg-surface hover:bg-surface-subtle border border-border-hairline text-ink-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
