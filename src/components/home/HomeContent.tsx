'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useLocale } from '@/components/providers/LocaleProvider';
import type { ProfileData, ProjectItem, CertificateItem, SkillsData } from '@/types';
import { Navbar } from '@/components/layout/Navbar';
import { Hero } from '@/components/hero/Hero';
import { WhyMeSection } from '@/components/home/WhyMeSection';
import { ServicesSection } from '@/components/home/ServicesSection';
import { TechStackSection } from '@/components/home/TechStackSection';
import { ProjectsSection } from '@/components/projects/ProjectsSection';
import { WorkProcessSection } from '@/components/home/WorkProcessSection';
import { Footer } from '@/components/layout/Footer';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

// Code-split heavy below-the-fold interactive sections (keeps SSR HTML for SEO)
const CertificatesSection = dynamic(() =>
  import('@/components/certificates/CertificatesSection').then(mod => mod.CertificatesSection)
);
const SkillsSection = dynamic(() =>
  import('@/components/skills/SkillsSection').then(mod => mod.SkillsSection)
);
const ContactSection = dynamic(() =>
  import('@/components/contact/ContactSection').then(mod => mod.ContactSection)
);

// Dynamically lazy-load AI Assistant Bot to minimize initial JS bundle size
const AIAssistantBot = dynamic(
  () => import('@/components/bot/AIAssistantBot').then(mod => mod.AIAssistantBot),
  { ssr: false }
);

interface HomeContentProps {
  profile: ProfileData;
  projects: ProjectItem[];
  certificates: CertificateItem[];
  skillsData: SkillsData;
}

export const HomeContent: React.FC<HomeContentProps> = ({
  profile,
  projects,
  certificates,
  skillsData,
}) => {
  const { lang, dict, toggleLanguage, setLanguage } = useLocale();

  return (
    <main
      id="main-content"
      className="min-h-screen bg-canvas text-ink transition-colors duration-300 relative selection:bg-lime selection:text-ink"
    >
      {/* Top Fixed Navigation */}
      <Navbar lang={lang} onToggleLang={toggleLanguage} dict={dict} />

      {/* Hero Section */}
      <Hero lang={lang} dict={dict} profile={profile} />

      {/* Why Work With Me / About Narrative */}
      <WhyMeSection lang={lang} />

      {/* What I Offer — Services */}
      <ServicesSection lang={lang} />

      {/* Core Technologies Pill Strip */}
      <TechStackSection lang={lang} />

      {/* Featured Projects (Coach Space & EduHub) */}
      <ProjectsSection lang={lang} dict={dict} projects={projects} />

      {/* Verified Accreditations & 11 Certificates in Interactive Book View */}
      <ErrorBoundary
        fallbackTitle={
          lang === 'ar' ? 'تعذر تحميل كتاب الشهادات' : 'Failed to load Certificates Book'
        }
        fallbackMessage={
          lang === 'ar'
            ? 'حدث خطأ مؤقت أثناء تصيير كتاب الشهادات، يمكنك المحاولة مجدداً.'
            : 'A temporary issue occurred while rendering the certificates book. You can retry.'
        }
      >
        <CertificatesSection lang={lang} dict={dict} certificates={certificates} />
      </ErrorBoundary>

      {/* Skills Matrix & Engineering Tools */}
      <SkillsSection lang={lang} dict={dict} skillsData={skillsData} />

      {/* How We Work Together — 4-Step Process */}
      <WorkProcessSection lang={lang} />

      {/* Contact Section */}
      <ContactSection lang={lang} dict={dict} profile={profile} />

      {/* Minimal Footer */}
      <Footer lang={lang} dict={dict} profile={profile} />

      {/* Floating Interactive AI Assistant Bot */}
      <ErrorBoundary fallback={null}>
        <AIAssistantBot lang={lang} dict={dict} profile={profile} onSetLang={setLanguage} />
      </ErrorBoundary>
    </main>
  );
};
