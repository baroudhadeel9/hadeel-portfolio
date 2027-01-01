import type { ProfileData } from '@/lib/schemas';
import { matchJobRequirementsAgainstPortfolio } from '@/core/ai/job-matcher';
import {
  INTENT_TRACES,
  normalizeQuery,
  scoreKeywords,
  type BotResponseResult,
  type ScoredIntent,
} from './botNormalizer';
import { BOT_INTENTS, getInitialBotGreeting, getQuickQuestions } from './botIntents';

export { normalizeQuery, getInitialBotGreeting, getQuickQuestions };
export type { BotResponseResult };

/**
 * Matches a visitor's message (Arabic MSA/dialects, Arabizi, or English) against the verified
 * portfolio intent registry plus deterministic tech/job-requirement matching.
 */
export const generateAIResponse = (
  userQuery: string,
  isAr: boolean,
  profile: ProfileData
): BotResponseResult => {
  const q = normalizeQuery(userQuery);

  // If the visitor lists multiple tech requirements or asks about an external gap skill (e.g. Docker/GraphQL/Vue),
  // immediately deliver an evidence-backed Match + Honest Gaps breakdown instead of a generic stack dump.
  const jobReport = matchJobRequirementsAgainstPortfolio(userQuery);
  const looksLikeJobCheck =
    jobReport.gaps.length > 0 || jobReport.matched.length >= 3;
  if (looksLikeJobCheck) {
    const trace = INTENT_TRACES.job_fit;
    const jobIntent = BOT_INTENTS.find(i => i.id === 'job_fit');
    if (jobIntent) {
      return {
        ...jobIntent.build(isAr, profile, userQuery),
        traceSteps: trace ? (isAr ? trace.ar : trace.en) : [],
      };
    }
  }

  let best: ScoredIntent | null = null;
  let bestScore = 0;

  for (const intent of BOT_INTENTS) {
    const kwScore = scoreKeywords(q, intent.keywords);
    if (kwScore > 0) {
      const total = kwScore * 10 + intent.priority;
      if (total > bestScore) {
        bestScore = total;
        best = intent;
      }
    }
  }

  if (best) {
    const trace = INTENT_TRACES[best.id];
    return {
      ...best.build(isAr, profile, userQuery),
      traceSteps: trace ? (isAr ? trace.ar : trace.en) : [],
    };
  }

  // Secondary intelligence pass: any single matched technical skill still gets a helpful fit reply
  if (jobReport.matched.length > 0) {
    const trace = INTENT_TRACES.job_fit;
    const jobIntent = BOT_INTENTS.find(i => i.id === 'job_fit');
    if (jobIntent) {
      return {
        ...jobIntent.build(isAr, profile, userQuery),
        traceSteps: trace ? (isAr ? trace.ar : trace.en) : [],
      };
    }
  }

  return {
    text: isAr
      ? `أنا الوكيل الذكي للمهندسة **${profile.name.ar}**! يمكنني إعطاؤك إجابة دقيقة ومباشرة عن:

• **المشاريع الحيّة:** \`EduHub Gaza\`، \`Coach Space\`، وتطبيق \`TO-Do\`.
• **المهارات والتقنيات:** \`React 19\`، \`Next.js 16\`، \`TypeScript\`، \`Laravel 11\`، \`PostgreSQL\`، ووكلاء الذكاء الاصطناعي.
• **مطابقة وظيفة أو مشروع:** الصق متطلبات وظيفتك أو فكرتك وسأحلّلها لك فوراً!`
      : `I’m the AI assistant for **${profile.name.en}**! I can give you sharp, verified answers on:

• **Live Projects:** \`EduHub Gaza\`, \`Coach Space\`, and \`TO-Do\`.
• **Stack & AI:** \`React 19\`, \`Next.js 16\`, \`TypeScript\`, \`Laravel 11\`, \`PostgreSQL\`, and AI agents.
• **Job Fit or Project Scope:** Paste a role description or project idea for an instant analysis!`,
    actionIds: ['navigate_projects', 'open_scoper', 'open_whatsapp'],
    followUps: getQuickQuestions(isAr).slice(0, 3),
    traceSteps: isAr
      ? ['تحليل السؤال داخل النطاق', 'عرض أبرز محاور المساعدة والتخطيط']
      : ['Analyzed query scope', 'Surfaced top portfolio topics & scoper'],
  };
};
