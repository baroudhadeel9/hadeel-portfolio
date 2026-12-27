import { z } from 'zod';

/**
 * Strictly allow-listed client actions the AI agent may propose or execute.
 * Prevents arbitrary URLs or untrusted redirects from LLM outputs.
 */
export const ALLOWED_ACTION_IDS = [
  'navigate_why_me',
  'navigate_services',
  'navigate_tech_stack',
  'navigate_projects',
  'navigate_certificates',
  'navigate_skills',
  'navigate_process',
  'navigate_contact',
  'open_eduhub',
  'open_coachspace',
  'open_todo',
  'open_whatsapp',
  'open_github',
  'open_linkedin',
  'switch_lang_ar',
  'switch_lang_en',
  'open_scoper',
] as const;

export const BotActionIdSchema = z.enum(ALLOWED_ACTION_IDS);
export type BotActionId = z.infer<typeof BotActionIdSchema>;

export const BotFollowUpSchema = z.object({
  label: z.string().min(1).max(60),
  query: z.string().min(1).max(200),
});
export type BotFollowUp = z.infer<typeof BotFollowUpSchema>;

export interface ActionMeta {
  labelAr: string;
  labelEn: string;
  variant?: 'primary' | 'secondary';
  sectionId?: string;
  externalUrl?: string;
  switchLang?: 'ar' | 'en';
  drawerTab?: 'chat' | 'explore' | 'scope';
}

export const BOT_ACTION_META: Record<BotActionId, ActionMeta> = {
  navigate_why_me: {
    labelAr: 'قسم من أنا؟',
    labelEn: 'About Section',
    sectionId: 'why-me',
  },
  navigate_services: {
    labelAr: 'استعراض الخدمات',
    labelEn: 'View Services',
    sectionId: 'services',
  },
  navigate_tech_stack: {
    labelAr: 'التقنيات المستخدمة',
    labelEn: 'Tech Stack',
    sectionId: 'tech-stack',
  },
  navigate_projects: {
    labelAr: 'قسم المشاريع',
    labelEn: 'View Projects',
    variant: 'primary',
    sectionId: 'projects',
  },
  navigate_certificates: {
    labelAr: 'فتح كتاب الشهادات',
    labelEn: 'Open Certificates',
    variant: 'primary',
    sectionId: 'certificates',
  },
  navigate_skills: {
    labelAr: 'مصفوفة المهارات',
    labelEn: 'Skills Matrix',
    sectionId: 'skills',
  },
  navigate_process: {
    labelAr: 'آلية العمل',
    labelEn: 'Work Process',
    sectionId: 'process',
  },
  navigate_contact: {
    labelAr: 'نموذج التواصل',
    labelEn: 'Contact Form',
    variant: 'primary',
    sectionId: 'contact',
  },
  open_eduhub: {
    labelAr: 'زيارة EduHub الحي',
    labelEn: 'Visit EduHub Live',
    variant: 'primary',
    externalUrl: 'https://gazaeduhub.com',
  },
  open_coachspace: {
    labelAr: 'زيارة Coach Space',
    labelEn: 'Visit Coach Space',
    variant: 'primary',
    externalUrl: 'https://coachspace-five.vercel.app',
  },
  open_todo: {
    labelAr: 'تجربة تطبيق TO-Do',
    labelEn: 'Try TO-Do App',
    variant: 'primary',
    externalUrl: 'https://to-do-rho-rouge.vercel.app',
  },
  open_whatsapp: {
    labelAr: 'محادثة واتساب',
    labelEn: 'WhatsApp Chat',
    variant: 'primary',
  },
  open_github: {
    labelAr: 'حساب GitHub',
    labelEn: 'GitHub Profile',
  },
  open_linkedin: {
    labelAr: 'حساب LinkedIn',
    labelEn: 'LinkedIn Profile',
  },
  switch_lang_ar: {
    labelAr: 'التحويل للعربية',
    labelEn: 'Switch to Arabic',
    switchLang: 'ar',
  },
  switch_lang_en: {
    labelAr: 'Switch to English',
    labelEn: 'Switch to English',
    switchLang: 'en',
  },
  open_scoper: {
    labelAr: 'فتح مخطّط المشروع التفاعلي',
    labelEn: 'Open Project Scoper',
    variant: 'primary',
    drawerTab: 'scope',
  },
};
