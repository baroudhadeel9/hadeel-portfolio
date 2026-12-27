import profileJson from '../../../data/profile.json';
import projectsJson from '../../../data/projects.json';
import certificatesJson from '../../../data/certificates.json';
import skillsJson from '../../../data/skills.json';
import { getSiteUrl } from '@/lib/site';
import type { DraftKnowledgeDocument } from './types';

interface ProfileData {
  name: { ar: string; en: string };
  title: { ar: string; en: string };
  subtitle: { ar: string; en: string };
  education: { degree: { ar: string; en: string }; university: { ar: string; en: string } };
  contact: {
    phone: string;
    phoneIntl: string;
    email: string;
    location: { ar: string; en: string };
    github: string;
    linkedin: string;
  };
  stats: { value: { ar: string; en: string }; label: { ar: string; en: string } }[];
}

interface ProjectData {
  id: string;
  title: string;
  titleAr: string;
  tagline: { ar: string; en: string };
  category: string;
  categoryAr: string;
  liveUrl?: string;
  githubUrl?: string;
  tech: string[];
  challenges: { ar: string; en: string };
  features: { title: { ar: string; en: string }; desc: { ar: string; en: string } }[];
}

interface CertificateData {
  id: string;
  title: string;
  titleAr: string;
  issuer: string;
  category: string;
  categoryLabel: { ar: string; en: string };
  verificationType: string;
  verificationCode?: string | null;
  hours?: string;
  hoursAr?: string;
  date?: string;
  description: { ar: string; en: string };
  verifyUrl?: string;
}

interface SkillCategoryData {
  category: { ar: string; en: string };
  skills: {
    name: string;
    level: string;
    levelAr: string;
    application: { ar: string; en: string };
  }[];
}

/**
 * Pure mapper converting the verified portfolio JSON files (`data/*.json`) into structured,
 * bilingual RAG documents. Zero fabricated facts; every statement comes directly from disk data.
 */
export function buildPortfolioKnowledgeDocuments(
  siteUrl: string = getSiteUrl()
): DraftKnowledgeDocument[] {
  const profile = profileJson as ProfileData;
  const projects = projectsJson as ProjectData[];
  const certificates = certificatesJson as CertificateData[];
  const skillCategories = skillsJson as SkillCategoryData[];

  const docs: DraftKnowledgeDocument[] = [];

  // 1. Profile, education, contact & verified summary stats
  const statsLines = profile.stats
    .map(stat => `- ${stat.value.en} (${stat.value.ar}): ${stat.label.en} / ${stat.label.ar}`)
    .join('\n');

  docs.push({
    sourceType: 'portfolio_json',
    externalKey: 'portfolio:profile',
    title: `${profile.name.en} — Profile & Contact`,
    category: 'profile',
    language: 'both',
    visibility: 'public',
    sourceUrl: siteUrl,
    metadata: { section: 'hero' },
    content: [
      `# ${profile.name.en} | ${profile.name.ar}`,
      `Title (EN): ${profile.title.en}`,
      `Title (AR): ${profile.title.ar}`,
      `Summary (EN): ${profile.subtitle.en}`,
      `Summary (AR): ${profile.subtitle.ar}`,
      `Education (EN): ${profile.education.degree.en}, ${profile.education.university.en}`,
      `Education (AR): ${profile.education.degree.ar}، ${profile.education.university.ar}`,
      `Location: ${profile.contact.location.en} / ${profile.contact.location.ar}`,
      `Email: ${profile.contact.email}`,
      `Phone / WhatsApp: ${profile.contact.phoneIntl}`,
      `GitHub: ${profile.contact.github}`,
      `LinkedIn: ${profile.contact.linkedin}`,
      `Portfolio URL: ${siteUrl}`,
      `## Verified Highlights\n${statsLines}`,
    ].join('\n\n'),
  });

  // 2. Live engineering projects (one document per project for crisp citations)
  for (const project of projects) {
    const featuresText = project.features
      .map(
        feature =>
          `- **${feature.title.en} / ${feature.title.ar}**: ${feature.desc.en}\n  ${feature.desc.ar}`
      )
      .join('\n');

    docs.push({
      sourceType: 'portfolio_json',
      externalKey: `portfolio:project:${project.id}`,
      title: `Project: ${project.title} (${project.titleAr})`,
      category: 'project',
      language: 'both',
      visibility: 'public',
      sourceUrl: project.liveUrl?.trim() || project.githubUrl?.trim() || siteUrl,
      metadata: {
        projectId: project.id,
        tech: project.tech,
        liveUrl: project.liveUrl,
        githubUrl: project.githubUrl,
      },
      content: [
        `# ${project.title} — ${project.titleAr}`,
        `Category: ${project.category} / ${project.categoryAr}`,
        `Live URL: ${project.liveUrl ?? 'N/A'}`,
        `GitHub URL: ${project.githubUrl ?? 'N/A'}`,
        `Technologies: ${project.tech.join(', ')}`,
        `## Overview\n${project.tagline.en}\n${project.tagline.ar}`,
        `## Problem & Architectural Solution\n${project.challenges.en}\n${project.challenges.ar}`,
        `## Key Features\n${featuresText}`,
      ].join('\n\n'),
    });
  }

  // 3. Verified certificates & intensive training
  for (const cert of certificates) {
    const metaParts = [
      `Issuer: ${cert.issuer}`,
      `Category: ${cert.categoryLabel.en} / ${cert.categoryLabel.ar}`,
      `Credential Type: ${cert.verificationType}`,
      cert.hours ? `Duration: ${cert.hours} (${cert.hoursAr ?? ''})` : null,
      cert.date ? `Date: ${cert.date}` : null,
      cert.verificationCode ? `Verification Code: ${cert.verificationCode}` : null,
      cert.verifyUrl ? `Verification URL: ${cert.verifyUrl}` : null,
    ].filter((line): line is string => Boolean(line));

    docs.push({
      sourceType: 'portfolio_json',
      externalKey: `portfolio:certificate:${cert.id}`,
      title: `Certificate: ${cert.title}`,
      category: 'certificate',
      language: 'both',
      visibility: 'public',
      sourceUrl: cert.verifyUrl ?? `${siteUrl}#certificates`,
      metadata: {
        certificateId: cert.id,
        issuer: cert.issuer,
        category: cert.category,
        verifyUrl: cert.verifyUrl ?? null,
      },
      content: [
        `# ${cert.title} — ${cert.titleAr}`,
        metaParts.join('\n'),
        `## Description\n${cert.description.en}\n${cert.description.ar}`,
      ].join('\n\n'),
    });
  }

  // 4. Skills matrix by engineering domain (no arbitrary numeric percentages presented as facts)
  for (const group of skillCategories) {
    const slug = group.category.en
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const skillsLines = group.skills
      .map(skill => `- **${skill.name}**: ${skill.application.en} / ${skill.application.ar}`)
      .join('\n');

    docs.push({
      sourceType: 'portfolio_json',
      externalKey: `portfolio:skills:${slug}`,
      title: `Skills: ${group.category.en}`,
      category: 'skill',
      language: 'both',
      visibility: 'public',
      sourceUrl: `${siteUrl}#skills`,
      metadata: { categoryEn: group.category.en, categoryAr: group.category.ar },
      content: [`# ${group.category.en} — ${group.category.ar}`, skillsLines].join('\n\n'),
    });
  }

  // 5. Verified services & work process (matching published site sections)
  docs.push({
    sourceType: 'portfolio_json',
    externalKey: 'portfolio:services-and-process',
    title: 'Services & Work Process — الخدمات وآلية العمل',
    category: 'service',
    language: 'both',
    visibility: 'public',
    sourceUrl: `${siteUrl}#services`,
    metadata: { section: 'services' },
    content: [
      '# Services & Collaboration Process | الخدمات وآلية العمل',
      '## Services (ماذا أقدم لكم؟)',
      '- **Front-End Engineering (تطوير واجهات الويب)**: React 19, Next.js 16, TypeScript, Tailwind CSS v4 — fast, responsive, bilingual RTL/LTR interfaces.',
      '- **Web Systems & Full-Stack Applications (أنظمة وتطبيقات الويب)**: API & database integration (Node.js, Laravel 11, PostgreSQL, Supabase), role-based dashboards, and AI agent integration.',
      '- **Performance & SEO Optimization (تحسين الأداء وSEO)**: Core Web Vitals optimization, semantic SEO, and WCAG accessibility.',
      '## Work Process (كيف يبدأ العمل؟)',
      '1. Discovery & Kickoff Call (الاستشارة واللقاء الأول) — discuss goals and requirements.',
      '2. Technical Planning & Scope (التحليل والتخطيط التقني) — choose stack, define deliverables and timeline.',
      '3. Design & Engineering (التطوير والبرمجة) — iterative delivery with live preview links.',
      '4. Testing & Launch (الاختبار والإطلاق) — performance/responsive QA, deployment, and follow-up support.',
      'Note: Exact project pricing is not published and should be discussed directly via the contact form or WhatsApp.',
    ].join('\n\n'),
  });

  return docs;
}
