import type { ProfileData } from '@/lib/schemas';
import type { BotActionId, BotFollowUp } from '@/lib/botActions';

export interface BotResponseResult {
  text: string;
  actionIds: BotActionId[];
  followUps: BotFollowUp[];
  traceSteps: string[];
}

export interface ScoredIntent {
  id: string;
  keywords: string[];
  priority: number;
  build: (isAr: boolean, profile: ProfileData) => Omit<BotResponseResult, 'traceSteps'>;
}

/**
 * Normalizes Arabic and English queries so spelling variants (أ/إ/آ, ة/ه, ى/ي, diacritics)
 * match reliably without fragile exact string checks.
 */
export function normalizeQuery(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[-_.,!?؟،:;()[\]{}'"]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Scores a normalized query against an intent's keyword list with boundary guards for short ASCII tokens.
 */
export function scoreKeywords(q: string, keywords: string[]): number {
  let score = 0;
  for (const kw of keywords) {
    if (q === kw) {
      score += 6;
    } else if (/^[a-z0-9]{1,3}$/.test(kw)) {
      const boundary = new RegExp(`(?:^|\\s)${kw}(?:\\s|$)`);
      if (boundary.test(q)) {
        score += 2;
      }
    } else if (q.includes(kw)) {
      score += kw.includes(' ') ? 5 : kw.length >= 5 ? 3 : 2;
    }
  }
  return score;
}

export const INTENT_TRACES: Record<string, { ar: string[]; en: string[] }> = {
  switch_english: {
    ar: ['فهم أمر تبديل اللغة', 'تجهيز إجراء التبديل للإنجليزية'],
    en: ['Detected language command', 'Prepared English switch tool'],
  },
  switch_arabic: {
    ar: ['فهم أمر تبديل اللغة', 'تجهيز إجراء التبديل للعربية'],
    en: ['Detected language command', 'Prepared Arabic RTL switch tool'],
  },
  greeting: {
    ar: ['تحليل التحية', 'تجهيز مقترحات البدء السريع'],
    en: ['Recognized greeting', 'Prepared quick-start options'],
  },
  thanks: {
    ar: ['تحليل رسالة الشكر', 'إظهار خطوات التواصل التالية'],
    en: ['Recognized appreciation', 'Surfaced next-step actions'],
  },
  certifications: {
    ar: ['مطابقة استفسار الشهادات', 'استرجاع 11 شهادة و320+ ساعة معتمدة'],
    en: ['Matched credentials intent', 'Retrieved 11 credentials & 320+ hours'],
  },
  eduhub: {
    ar: ['قراءة دراسة حالة EduHub Gaza', 'استخراج معمارية Next.js 16 وLaravel 11'],
    en: ['Loaded EduHub Gaza case study', 'Extracted Next.js 16 & Laravel 11 stack'],
  },
  coachspace: {
    ar: ['قراءة دراسة حالة Coach Space', 'استخراج معمارية LMS متعددة الأدوار'],
    en: ['Loaded Coach Space case study', 'Extracted multi-role LMS architecture'],
  },
  todo: {
    ar: ['قراءة بيانات TO-Do Task Manager', 'استخراج تفاصيل LocalStorage والتصميم'],
    en: ['Loaded TO-Do Task Manager', 'Extracted LocalStorage & UI details'],
  },
  services: {
    ar: ['استرجاع قائمة الخدمات (3 مسارات)', 'ربط رابط آلية العمل والتواصل'],
    en: ['Loaded 3 service offerings', 'Attached process & contact actions'],
  },
  process: {
    ar: ['قراءة خطوات آلية العمل (01–04)', 'تجهيز رابط التنقل للقسم'],
    en: ['Loaded 4-step process', 'Attached section navigation tool'],
  },
  projects: {
    ar: ['مسح جميع المشاريع الحية (3)', 'ترتيب الروابط المباشرة'],
    en: ['Indexed all 3 live projects', 'Prepared live preview links'],
  },
  ai: {
    ar: ['استرجاع اعتمادات Anthropic', 'تجميع خبرات الوكلاء واستدعاء الأدوات'],
    en: ['Checked Anthropic certifications', 'Compiled agentic tool-calling skills'],
  },
  stack: {
    ar: ['قراءة مصفوفة التقنيات الموثّقة', 'تجميع أدوات Frontend وBackend'],
    en: ['Loaded verified tech stack', 'Grouped Frontend & Backend tools'],
  },
  why_me: {
    ar: ['قراءة ملف التعريف (profile.json)', 'استخراج نقاط التميّز الهندسي'],
    en: ['Read verified profile data', 'Extracted key differentiators'],
  },
  contact: {
    ar: ['استرجاع قنوات التواصل الموثّقة', 'تجهيز روابط واتساب والبريد وLinkedIn'],
    en: ['Retrieved verified contact channels', 'Prepared WhatsApp, email & LinkedIn'],
  },
  planning: {
    ar: ['تقدير المعمارية والمدة الزمنية', 'تجهيز مخطّط المشروع التفاعلي'],
    en: ['Estimated stack & timeline', 'Prepared Interactive Project Scoper'],
  },
};
