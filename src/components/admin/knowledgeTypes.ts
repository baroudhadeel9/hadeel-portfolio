export interface DocItem {
  id: string;
  sourceType: string;
  externalKey: string | null;
  title: string;
  visibility: 'public' | 'private';
  category: string;
  isActive: boolean;
  chunkCount: number;
  embeddedCount: number;
  updatedAt: string;
}

export const KNOWLEDGE_CATEGORIES = [
  'profile',
  'experience',
  'project',
  'skill',
  'certificate',
  'service',
  'faq',
  'cv',
  'goal',
  'other',
] as const;

export type KnowledgeCategoryValue = (typeof KNOWLEDGE_CATEGORIES)[number];
