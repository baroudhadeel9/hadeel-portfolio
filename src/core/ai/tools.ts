import 'server-only';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { tool } from 'ai';
import { z } from 'zod';
import profileJson from '../../../data/profile.json';
import projectsJson from '../../../data/projects.json';
import { getSiteUrl, getWhatsAppUrl } from '@/lib/site';
import { retrievePublicKnowledge } from '../rag/retriever';
import type { StoredCitation } from '../db/schema';
import { matchJobRequirementsAgainstPortfolio } from './job-matcher';
import { recordKnowledgeGap } from './telemetry';

interface ProjectRecord {
  id: string;
  title: string;
  titleAr: string;
  tagline: { ar: string; en: string };
  category: string;
  categoryAr: string;
  image: string;
  liveUrl?: string;
  githubUrl?: string;
  tech: string[];
  challenges: { ar: string; en: string };
  features: { title: { ar: string; en: string }; desc: { ar: string; en: string } }[];
}

export interface PortfolioToolCallbacks {
  onCitations?: (citations: StoredCitation[]) => void;
  onToolSummary?: (toolName: string, summary: string) => void;
}

const KNOWN_CATEGORIES = [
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

/**
 * Checks safely on the server whether a downloadable CV PDF actually exists inside `public/cv/`.
 * Never returns a broken/fabricated download URL.
 */
function findAvailableCvUrl(): string | null {
  try {
    const cvDir = path.join(process.cwd(), 'public', 'cv');
    if (!existsSync(cvDir)) return null;
    const pdf = readdirSync(cvDir).find(file => file.toLowerCase().endsWith('.pdf'));
    if (!pdf) return null;
    return `${getSiteUrl()}/cv/${encodeURIComponent(pdf)}`;
  } catch {
    return null;
  }
}

/**
 * Creates the 5 strictly Zod-validated, read-safe tools exposed to the AI Portfolio Agent.
 * Zero shell execution, zero arbitrary HTTP fetches, and strict public-only RAG access.
 */
export function createPortfolioTools(callbacks: PortfolioToolCallbacks = {}) {
  const projects = projectsJson as ProjectRecord[];

  return {
    searchKnowledgeBase: tool({
      description:
        'Search Eng. Hadeel Emad Baroud’s verified public knowledge base (profile, projects, skills, certificates, services, CV). Call before answering factual questions about her.',
      inputSchema: z.object({
        query: z
          .string()
          .min(2)
          .max(300)
          .describe('Natural language search query in Arabic or English.'),
        category: z
          .enum(KNOWN_CATEGORIES)
          .optional()
          .describe('Optional category filter to narrow retrieval.'),
      }),
      execute: async ({ query, category }) => {
        const result = await retrievePublicKnowledge({ query, category, limit: 5 });
        callbacks.onCitations?.(result.citations);
        callbacks.onToolSummary?.(
          'searchKnowledgeBase',
          result.chunks.length > 0
            ? `Found ${result.chunks.length} verified chunk(s)`
            : 'No direct database hits found'
        );

        // Auto-capture knowledge gaps when DB retrieval exists yet similarity is weak
        if (result.usedVectorSearch && result.topSimilarity < 0.35) {
          await recordKnowledgeGap(query, result.topSimilarity);
        }

        // Fall back safely to structured JSON summary if DB is unconfigured in local dev
        if (!result.usedVectorSearch && !result.usedLexicalSearch) {
          return {
            source: 'portfolio_static_fallback',
            results: [
              {
                title: profileJson.name.en,
                category: 'profile',
                excerpt: `${profileJson.title.en} | ${profileJson.education.degree.en}, ${profileJson.education.university.en}. Live projects: ${projects.map(p => `${p.title} (${p.liveUrl ?? ''})`).join(', ')}.`,
              },
            ],
            note: 'Vector database is not currently configured; call getProjectDetails or matchJobRequirements for structured verified records.',
          };
        }

        return {
          source: 'hybrid_rag',
          topSimilarity: result.topSimilarity,
          results: result.chunks.map(chunk => ({
            title: chunk.title,
            category: chunk.category,
            sourceUrl: chunk.sourceUrl,
            similarity: Number(chunk.vectorScore.toFixed(3)),
            excerpt: chunk.content.slice(0, 700),
          })),
        };
      },
    }),

    getProjectDetails: tool({
      description:
        'Fetch verified architecture details, tech stack, features, image path, and live URLs for a portfolio project card (`eduhub-gaza`, `coach-space`, `todo-app`).',
      inputSchema: z.object({
        projectId: z
          .string()
          .min(1)
          .max(60)
          .describe('Project ID or name, e.g. eduhub-gaza, coach-space, todo-app.'),
      }),
      execute: async ({ projectId }) => {
        const needle = projectId.trim().toLowerCase();
        const found = projects.find(
          p =>
            p.id.toLowerCase() === needle ||
            p.title.toLowerCase().includes(needle) ||
            p.titleAr.toLowerCase().includes(needle)
        );

        if (!found) {
          callbacks.onToolSummary?.('getProjectDetails', `Project "${projectId}" not found`);
          return {
            found: false,
            availableProjects: projects.map(p => ({ id: p.id, title: p.title })),
          };
        }

        callbacks.onToolSummary?.('getProjectDetails', `Loaded card for ${found.title}`);
        return {
          found: true,
          project: {
            id: found.id,
            title: found.title,
            titleAr: found.titleAr,
            category: found.category,
            categoryAr: found.categoryAr,
            image: found.image,
            liveUrl: found.liveUrl?.trim() ?? null,
            githubUrl: found.githubUrl?.trim() ?? null,
            tech: found.tech,
            tagline: found.tagline,
            challenges: found.challenges,
            features: found.features,
          },
        };
      },
    }),

    matchJobRequirements: tool({
      description:
        'Compare a pasted job description or list of technical requirements against Hadeel’s verified skills, projects, and certificates. Always returns both evidence-backed matches AND honest gaps.',
      inputSchema: z.object({
        jobDescription: z
          .string()
          .min(10)
          .max(4000)
          .describe('Job posting text or required skills list pasted by a recruiter/visitor.'),
      }),
      execute: async ({ jobDescription }) => {
        const report = matchJobRequirementsAgainstPortfolio(jobDescription);
        callbacks.onToolSummary?.(
          'matchJobRequirements',
          `Matched ${report.matched.length}, gaps ${report.gaps.length}`
        );
        return report;
      },
    }),

    getContactAndCV: tool({
      description:
        'Return verified contact channels (email, WhatsApp, GitHub, LinkedIn, portfolio URL) and check whether a downloadable CV PDF file currently exists.',
      inputSchema: z.object({
        intent: z
          .enum(['contact', 'cv', 'hire', 'project_inquiry'])
          .optional()
          .describe('Why the visitor wants contact or CV info.'),
      }),
      execute: async ({ intent }) => {
        const cvUrl = findAvailableCvUrl();
        callbacks.onToolSummary?.(
          'getContactAndCV',
          cvUrl
            ? 'Returned contact links + CV PDF URL'
            : 'Returned contact links (no CV uploaded yet)'
        );
        return {
          intent: intent ?? 'contact',
          name: profileJson.name,
          location: profileJson.contact.location,
          email: profileJson.contact.email,
          whatsappUrl: getWhatsAppUrl(profileJson.contact.phoneIntl),
          phoneIntl: profileJson.contact.phoneIntl,
          githubUrl: profileJson.contact.github,
          linkedinUrl: profileJson.contact.linkedin,
          portfolioUrl: getSiteUrl(),
          cvAvailable: Boolean(cvUrl),
          cvUrl,
          cvNote: cvUrl
            ? 'Direct PDF CV download is available.'
            : 'No CV PDF is uploaded yet. Visitors can request the latest CV directly via email, LinkedIn, or WhatsApp.',
        };
      },
    }),

    logKnowledgeGap: tool({
      description:
        'Anonymously log a visitor question that could not be answered confidently from verified portfolio records so the owner can add missing info later.',
      inputSchema: z.object({
        question: z.string().min(3).max(300),
        topSimilarity: z.number().min(0).max(1).optional(),
      }),
      execute: async ({ question, topSimilarity }) => {
        const saved = await recordKnowledgeGap(question, topSimilarity ?? 0);
        callbacks.onToolSummary?.(
          'logKnowledgeGap',
          saved ? 'Gap recorded anonymously' : 'Skipped (DB not configured)'
        );
        return { recorded: saved };
      },
    }),
  };
}

export type PortfolioToolSet = ReturnType<typeof createPortfolioTools>;
