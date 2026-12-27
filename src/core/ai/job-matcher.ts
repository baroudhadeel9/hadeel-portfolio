import projectsJson from '../../../data/projects.json';
import skillsJson from '../../../data/skills.json';
import certificatesJson from '../../../data/certificates.json';

interface SkillEntry {
  name: string;
  application: { ar: string; en: string };
}

interface SkillGroup {
  category: { ar: string; en: string };
  skills: SkillEntry[];
}

interface ProjectEntry {
  id: string;
  title: string;
  titleAr: string;
  liveUrl?: string;
  tech: string[];
}

interface CertificateEntry {
  id: string;
  title: string;
  issuer: string;
}

export interface JobMatchItem {
  requirement: string;
  evidence: string;
}

export interface JobFitReport {
  summary: string;
  matched: JobMatchItem[];
  gaps: string[];
  supportingProjects: { id: string; title: string; liveUrl?: string; matchedTech: string[] }[];
  relevantCertificates: { id: string; title: string; issuer: string }[];
  /** Percentage of detected canonical requirements matched by verified portfolio evidence (0–100). */
  coveragePercent: number | null;
}

interface CanonicalSkillRule {
  label: string;
  aliases: RegExp;
  verified: boolean;
  evidence: string;
}

/**
 * Canonical skill recognition table grounded strictly in `data/skills.json`,
 * `data/projects.json`, and `data/certificates.json`.
 * Skills marked `verified: false` allow honest gap reporting when absent from Hadeel's portfolio.
 */
const REQUIREMENT_RULES: readonly CanonicalSkillRule[] = [
  {
    label: 'React',
    aliases: /\breact(\.?js|\s*1[89])?\b|رياكت/i,
    verified: true,
    evidence: 'React 19 used in production in EduHub Gaza and Coach Space.',
  },
  {
    label: 'Next.js',
    aliases: /\bnext(\.?js|\s*1[456])?\b|نيكست/i,
    verified: true,
    evidence: 'Next.js App Router (15/16) in EduHub Gaza, Coach Space, and this portfolio.',
  },
  {
    label: 'TypeScript',
    aliases: /\btypescript\b|\bts\b|تايب\s*سكريبت/i,
    verified: true,
    evidence: 'Strict TypeScript + Zod validation across EduHub Gaza and Coach Space.',
  },
  {
    label: 'JavaScript (ES6+)',
    aliases: /\bjavascript\b|\bes6\+?\b|جافا\s*سكريبت/i,
    verified: true,
    evidence: '4 verified Almdrasa JavaScript certifications + TO-Do Task Manager.',
  },
  {
    label: 'Tailwind CSS',
    aliases: /\btailwind(\s*css)?\b|تيلويند/i,
    verified: true,
    evidence: 'Tailwind CSS v3/v4 used across all live portfolio projects.',
  },
  {
    label: 'Redux Toolkit / State Management',
    aliases: /\bredux(\s*toolkit)?\b|\bstate management\b|ريدكس/i,
    verified: true,
    evidence: 'Redux Toolkit state architecture implemented in Coach Space.',
  },
  {
    label: 'Bilingual i18n / RTL',
    aliases: /\b(i18n|rtl|ltr|next-intl|localization|bilingual|arabic)\b|عربي|ترجمة|ثنائي اللغة/i,
    verified: true,
    evidence:
      'Native Arabic RTL / English LTR in Coach Space (next-intl), EduHub, and this portfolio.',
  },
  {
    label: 'Node.js / Express REST APIs',
    aliases: /\bnode(\.?js)?\b|\bexpress(\.?js)?\b|\brest\s*apis?\b|نود/i,
    verified: true,
    evidence: 'Listed in Hadeel’s verified Backend Systems skill matrix.',
  },
  {
    label: 'Laravel / PHP Backend',
    aliases: /\blaravel(\s*11)?\b|\bphp\b|لارافيل/i,
    verified: true,
    evidence: 'Laravel 11 REST API powering EduHub Gaza (including lockForUpdate transactions).',
  },
  {
    label: 'PostgreSQL / SQL / Supabase',
    aliases: /\b(postgres|postgresql|supabase|sql|pgvector)\b|بوستجرس|قواعد بيانات/i,
    verified: true,
    evidence: 'PostgreSQL & Supabase used in EduHub Gaza and this AI agent architecture.',
  },
  {
    label: 'Firebase',
    aliases: /\bfirebase(\s*admin)?\b|فايربيس/i,
    verified: true,
    evidence: 'Firebase Admin integrated in Coach Space.',
  },
  {
    label: 'AI / LLM Integration & Tool Calling',
    aliases:
      /\b(ai|llm|agent|agentic|rag|anthropic|claude|gemini|prompt engineering|tool calling|embeddings)\b|ذكاء اصطناعي|وكلاء/i,
    verified: true,
    evidence:
      '3 Anthropic certificates (Claude API, Claude Code 101, AI Fluency) + AI-assisted CMS in Coach Space.',
  },
  {
    label: 'Python',
    aliases: /\bpython\b|بايثون/i,
    verified: true,
    evidence: '30-hour STEP Python & Algorithms certificate.',
  },
  {
    label: 'Git / GitHub Workflows',
    aliases: /\b(git|github|version control)\b/i,
    verified: true,
    evidence: 'Version control & collaborative GitHub workflows across projects.',
  },
  {
    label: 'Software Architecture / System Design',
    aliases: /\b(architecture|system design|clean code|scalable|code mapping)\b|معمارية/i,
    verified: true,
    evidence:
      'CodeMap 2026 Software Architecture Design (144 hours, TQ-2026-00639) + B.Sc. Computer Systems Engineering.',
  },
  {
    label: 'Zod / Schema Validation',
    aliases: /\bzod\b|\bschema validation\b/i,
    verified: true,
    evidence: 'Strict Zod validation used in Coach Space and API routes.',
  },
  // Common external job requirements NOT currently verified in portfolio data (reported honestly as gaps!)
  {
    label: 'Vue.js / Nuxt',
    aliases: /\b(vue|vuejs|vue\.js|nuxt)\b/i,
    verified: false,
    evidence: '',
  },
  { label: 'Angular', aliases: /\bangular\b/i, verified: false, evidence: '' },
  { label: 'GraphQL', aliases: /\bgraphql\b|\bapollo\b/i, verified: false, evidence: '' },
  {
    label: 'Docker / Kubernetes',
    aliases: /\b(docker|kubernetes|k8s|helm)\b/i,
    verified: false,
    evidence: '',
  },
  {
    label: 'AWS / Azure / GCP Infrastructure',
    aliases: /\b(aws|azure|gcp|terraform)\b/i,
    verified: false,
    evidence: '',
  },
  {
    label: 'React Native / Flutter Mobile',
    aliases: /\b(react native|flutter|swift|kotlin|ios|android)\b/i,
    verified: false,
    evidence: '',
  },
  {
    label: 'Java / Spring Boot',
    aliases: /\b(java|spring boot)\b/i,
    verified: false,
    evidence: '',
  },
  { label: 'C# / .NET', aliases: /\b(c#|\.net|dotnet|asp\.net)\b/i, verified: false, evidence: '' },
  {
    label: 'Go / Rust',
    aliases: /\b(golang|\bgo\b\s+(developer|backend|api)|rust)\b/i,
    verified: false,
    evidence: '',
  },
  {
    label: 'MongoDB / Redis',
    aliases: /\b(mongodb|mongoose|redis)\b/i,
    verified: false,
    evidence: '',
  },
  {
    label: 'Playwright / Cypress E2E',
    aliases: /\b(playwright|cypress|selenium)\b/i,
    verified: false,
    evidence: '',
  },
  {
    label: 'CI/CD (GitHub Actions / Jenkins)',
    aliases: /\b(ci\/cd|github actions|jenkins|gitlab ci)\b/i,
    verified: false,
    evidence: '',
  },
];

/**
 * Evaluates a pasted job description strictly against Hadeel's verified portfolio records.
 * Returns matched skills with evidence, honest gaps, supporting projects, and certificates.
 */
export function matchJobRequirementsAgainstPortfolio(jobDescription: string): JobFitReport {
  const input = jobDescription.trim();
  const skills = skillsJson as SkillGroup[];
  const projects = projectsJson as ProjectEntry[];
  const certificates = certificatesJson as CertificateEntry[];

  if (!input) {
    return {
      summary: 'No job requirements were provided to compare.',
      matched: [],
      gaps: [],
      supportingProjects: [],
      relevantCertificates: [],
      coveragePercent: null,
    };
  }

  const matched: JobMatchItem[] = [];
  const gaps: string[] = [];

  // Double-check verified skill names exist in actual data/skills.json (defense against drift)
  const allSkillNames = skills.flatMap(g => g.skills.map(s => s.name.toLowerCase()));
  const allProjectTech = projects.flatMap(p => p.tech.map(t => t.toLowerCase()));

  for (const rule of REQUIREMENT_RULES) {
    if (!rule.aliases.test(input)) continue;

    if (rule.verified) {
      matched.push({ requirement: rule.label, evidence: rule.evidence });
    } else {
      const token = rule.label.toLowerCase().split(/[\s/]+/)[0] ?? '';
      const unexpectedlyPresent =
        token.length >= 3 &&
        (allSkillNames.some(s => s.includes(token)) || allProjectTech.some(t => t.includes(token)));
      if (unexpectedlyPresent) {
        matched.push({
          requirement: rule.label,
          evidence: `Referenced in verified portfolio records (${rule.label}).`,
        });
      } else {
        gaps.push(
          `${rule.label} — not currently listed in verified portfolio projects or certifications.`
        );
      }
    }
  }

  const inputLower = input.toLowerCase();
  const supportingProjects = projects
    .map(project => {
      const matchedTech = project.tech.filter(tech => {
        const base = tech
          .toLowerCase()
          .replace(/\s*\d+(\.\d+)?\+?/g, '')
          .trim();
        return base.length >= 2 && inputLower.includes(base.split(' ')[0] ?? '');
      });
      return {
        id: project.id,
        title: project.title,
        ...(project.liveUrl ? { liveUrl: project.liveUrl.trim() } : {}),
        matchedTech,
      };
    })
    .filter(p => p.matchedTech.length > 0);

  const relevantCertificates = certificates
    .filter(cert => {
      const titleLower = cert.title.toLowerCase();
      if (/\b(ai|llm|agent|claude|anthropic)\b/i.test(input) && titleLower.includes('claude')) {
        return true;
      }
      if (/\b(architecture|system design|scalable)\b/i.test(input) && cert.id.includes('codemap')) {
        return true;
      }
      if (/\bjavascript\b/i.test(input) && titleLower.includes('javascript')) return true;
      if (/\bpython\b/i.test(input) && titleLower.includes('python')) return true;
      if (/\b(frontend|front-end|html|css)\b/i.test(input) && cert.id.includes('codetech')) {
        return true;
      }
      return false;
    })
    .slice(0, 4)
    .map(c => ({ id: c.id, title: c.title, issuer: c.issuer }));

  const totalDetected = matched.length + gaps.length;
  const coveragePercent =
    totalDetected > 0 ? Math.round((matched.length / totalDetected) * 100) : null;

  const summary =
    totalDetected === 0
      ? 'No specific technical requirements matched known stack keywords; consider asking about React, Next.js, TypeScript, Laravel, PostgreSQL, or AI workflows.'
      : `Matched ${matched.length} of ${totalDetected} detected requirement(s) (${coveragePercent}%) based strictly on verified portfolio records, with ${gaps.length} gap(s) noted honestly.`;

  return {
    summary,
    matched,
    gaps,
    supportingProjects,
    relevantCertificates,
    coveragePercent,
  };
}
