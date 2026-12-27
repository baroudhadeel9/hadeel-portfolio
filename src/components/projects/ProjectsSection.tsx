'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { EditorialSectionHeader } from '@/components/common/EditorialSectionHeader';
import type { ProjectItem, Dictionary } from '@/types';
import { InteractiveProjectCard } from './InteractiveProjectCard';

const ProjectCaseStudyModal = dynamic(
  () => import('./ProjectCaseStudyModal').then((mod) => mod.ProjectCaseStudyModal),
  { ssr: false }
);

interface ProjectsSectionProps {
  lang: 'ar' | 'en';
  dict: Dictionary;
  projects: ProjectItem[];
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ lang, dict, projects }) => {
  const isAr = lang === 'ar';
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const getDomain = (url?: string): string => {
    if (!url) return '';
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace(/^www\./, '');
    } catch {
      const parts = url.replace(/^https?:\/\//, '').split('/');
      return parts[0] ?? '';
    }
  };

  return (
    <section
      id="projects"
      className="py-20 sm:py-28 relative overflow-hidden bg-surface text-ink border-t border-border-hairline scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Editorial Chapter 01 Header */}
        <EditorialSectionHeader
          index="01"
          eyebrow={dict.projects.badge}
          titleLead={isAr ? 'المشاريع' : 'Engineered'}
          titleAccent={isAr ? 'والأنظمة المنفذة.' : 'systems.'}
          subtitle={dict.projects.subtitle}
          actionSlot={
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-canvas border border-border-hairline text-xs font-mono font-semibold text-ink-secondary">
              <span>{String(projects.length).padStart(2, '0')}</span>
              <span className="text-ink-muted font-sans">
                {isAr ? 'مشاريع حية' : 'Live Case Studies'}
              </span>
            </span>
          }
        />

        {/* Projects Grid */}
        {projects.length === 0 ? (
          <div className="text-center py-12 p-8 rounded-2xl border border-border-hairline bg-canvas text-ink-muted text-sm font-sans">
            {dict.projects.empty}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
            {projects.map((proj, idx) => {
              const domain = getDomain(proj.liveUrl);

              return (
                <motion.div
                  key={proj.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  className="h-full flex"
                >
                  <InteractiveProjectCard
                    proj={proj}
                    index={idx}
                    isAr={isAr}
                    domain={domain}
                    dict={dict}
                    onInspectCaseStudy={(p) => setSelectedProject(p)}
                  />
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Case Study & Architecture Modal */}
      <ProjectCaseStudyModal
        project={selectedProject}
        isAr={isAr}
        domain={getDomain(selectedProject?.liveUrl)}
        dict={dict}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
};
