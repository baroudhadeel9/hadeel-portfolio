export interface ProjectCardPayload {
  id: string;
  title: string;
  titleAr: string;
  category: string;
  categoryAr: string;
  image: string;
  liveUrl: string | null;
  githubUrl: string | null;
  tech: string[];
  tagline: { ar: string; en: string };
}

export interface JobFitPayload {
  summary: string;
  matched: { requirement: string; evidence: string }[];
  gaps: string[];
  supportingProjects: { id: string; title: string; liveUrl?: string; matchedTech: string[] }[];
  relevantCertificates: { id: string; title: string; issuer: string }[];
  coveragePercent: number | null;
}

export interface ContactToolPayload {
  name: { ar: string; en: string };
  email: string;
  whatsappUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  cvAvailable: boolean;
  cvUrl: string | null;
  cvNote: string;
}

export interface SearchKnowledgePayload {
  source: string;
  topSimilarity?: number;
  results?: {
    title: string;
    category: string;
    sourceUrl?: string;
    similarity?: number;
    excerpt: string;
  }[];
}
