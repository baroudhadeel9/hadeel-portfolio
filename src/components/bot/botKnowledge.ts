import type { ProfileData } from '@/lib/schemas';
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
 * Matches a visitor's message against the verified portfolio intent registry using normalized
 * keyword scoring and returns structured replies, tool actions, follow-ups, and trace steps.
 */
export const generateAIResponse = (
  userQuery: string,
  isAr: boolean,
  profile: ProfileData
): BotResponseResult => {
  const q = normalizeQuery(userQuery);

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
      ...best.build(isAr, profile),
      traceSteps: trace ? (isAr ? trace.ar : trace.en) : [],
    };
  }

  return {
    text: isAr
      ? `سؤال رائع! لم أجد إجابة دقيقة داخل قاعدة بيانات ملف **م. هديل بارود** لهذا الاستفسار.

يمكنك استعراض المشاريع والخدمات أدناه أو مراسلة هديل مباشرة عبر واتساب لتفاصيل مخصصة.`
      : `Great question! I don’t have a specific verified entry for that in **Eng. Hadeel Baroud’s** portfolio database.

Explore her live work below or message her directly on WhatsApp for tailored answers.`,
    actionIds: ['navigate_projects', 'open_scoper', 'open_whatsapp'],
    followUps: getQuickQuestions(isAr).slice(0, 3),
    traceSteps: isAr
      ? ['البحث في قاعدة بيانات البورتفوليو', 'اقتراح بدائل وتخطيط تفاعلي']
      : ['Searched verified portfolio knowledge base', 'Surfaced helpful actions & scoper'],
  };
};
