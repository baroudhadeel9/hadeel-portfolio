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
  build: (
    isAr: boolean,
    profile: ProfileData,
    rawQuery: string
  ) => Omit<BotResponseResult, 'traceSteps'>;
}

/**
 * Normalizes Arabic (MSA & dialects), English, and elongated spellings (`مرررحبا` -> `مرحبا`,
 * `أ/إ/آ`, `ة/ه`, `ى/ي`, diacritics) so natural visitor messages match reliably.
 */
export function normalizeQuery(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[-_.,!?؟،:;()[\]{}'"]+/g, ' ')
    .replace(/(.)\1{2,}/g, '$1$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strips common Arabic definite-article & single-letter prefixes (`ال`, `و`, `ب`, `ل`)
 * for resilient matching across Levantine/Egyptian/Gulf/MSA phrasing.
 */
export function stemArabicToken(token: string): string {
  let t = token;
  if (t.length >= 4 && /^[وبل]ال/.test(t)) {
    t = t.slice(3);
  } else if (t.length >= 4 && t.startsWith('ال')) {
    t = t.slice(2);
  } else if (t.length >= 5 && /^[وبلف]/.test(t) && /[\u0600-\u06FF]/.test(t)) {
    t = t.slice(1);
  }
  return t;
}

/**
 * Scores a normalized query against an intent's keyword list using exact, phrase, stem,
 * and word-boundary matching (preventing short ASCII tokens like `hi`/`ai` from false hits).
 */
export function scoreKeywords(q: string, keywords: string[]): number {
  const tokens = q.split(' ').filter(Boolean);
  const stemmedTokens = new Set(tokens.map(stemArabicToken));
  const strippedQuery = tokens.map(stemArabicToken).join(' ');
  let score = 0;

  for (const kw of keywords) {
    if (q === kw || strippedQuery === kw) {
      score += 7;
    } else if (/^[a-z0-9]{1,3}$/.test(kw)) {
      const boundary = new RegExp(`(?:^|\\s)${kw}(?:\\s|$)`);
      if (boundary.test(q)) {
        score += 2.5;
      }
    } else if (kw.includes(' ')) {
      if (q.includes(kw) || strippedQuery.includes(kw)) {
        score += 6;
      }
    } else if (q.includes(kw) || stemmedTokens.has(kw) || stemmedTokens.has(stemArabicToken(kw))) {
      score += kw.length >= 5 ? 3.5 : 2.5;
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
  pricing: {
    ar: ['تحليل استفسار التسعير والمدة', 'تجهيز مخطّط المشروع وروابط التواصل'],
    en: ['Analyzed pricing & timeline query', 'Prepared Project Scoper & contact options'],
  },
  job_fit: {
    ar: ['استخراج متطلبات الوظيفة', 'مطابقة المهارات الفعلية وكشف الفجوات بصراحة'],
    en: ['Parsed job requirements', 'Matched verified skills & reported honest gaps'],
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
    ar: ['استرجاع قنوات التواصل الموثّقة', 'تجهيز روابط البريد وLinkedIn وGitHub'],
    en: ['Retrieved verified contact channels', 'Prepared email, LinkedIn & GitHub links'],
  },
  planning: {
    ar: ['تقدير المعمارية والمدة الزمنية', 'تجهيز مخطّط المشروع التفاعلي'],
    en: ['Estimated stack & timeline', 'Prepared Interactive Project Scoper'],
  },
};
