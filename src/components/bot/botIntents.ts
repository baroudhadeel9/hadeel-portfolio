import type { ScoredIntent } from './botNormalizer';
import { GENERAL_INTENTS, getQuickQuestions } from './intents/generalIntents';
import { PORTFOLIO_INTENTS } from './intents/portfolioIntents';

export { getQuickQuestions };

export const getInitialBotGreeting = (isAr: boolean): string => {
  return isAr
    ? `أهلاً بك! أنا الوكيل الذكي للمهندسة **هديل عماد بارود**.

اسألني عن المشاريع والخدمات والشهادات، الصق **وصف وظيفة** لأقارنه بمهاراتها بصراحة، أو اطلب تخطيط مشروعك القادم!`
    : `Welcome! I’m the intelligent assistant for **Eng. Hadeel Emad Baroud**.

Ask about her projects, services, credentials, paste a **job description** for an honest skills-and-gaps comparison, or scope your next product!`;
};

export const BOT_INTENTS: ScoredIntent[] = [...GENERAL_INTENTS, ...PORTFOLIO_INTENTS];
