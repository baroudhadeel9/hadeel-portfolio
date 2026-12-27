'use client';

import React from 'react';
import { ArrowUpRight, FolderKanban, Award, Wrench, Compass } from 'lucide-react';
import type { BotActionId } from '@/lib/botActions';

interface AgentExploreTabProps {
  isAr: boolean;
  onAsk: (query: string) => void;
  onExecuteAction: (actionId: BotActionId) => void;
}

export const AgentExploreTab: React.FC<AgentExploreTabProps> = ({
  isAr,
  onAsk,
  onExecuteAction,
}) => {
  const projects: { title: string; tag: string; query: string; action: BotActionId }[] = [
    {
      title: 'EduHub Gaza',
      tag: isAr ? 'Next.js 16 · Laravel 11' : 'Next.js 16 · Laravel 11',
      query: isAr ? 'اشرح معمارية منصة EduHub Gaza بالتفصيل' : 'Explain EduHub Gaza architecture',
      action: 'open_eduhub',
    },
    {
      title: 'Coach Space',
      tag: isAr ? 'منصة LMS متعددة الأدوار' : 'Multi-Role LMS',
      query: isAr ? 'أخبرني عن مشروع Coach Space' : 'Tell me about Coach Space',
      action: 'open_coachspace',
    },
    {
      title: 'TO-Do Task Manager',
      tag: isAr ? 'JS ES6+ · Tailwind v4' : 'JS ES6+ · Tailwind v4',
      query: isAr ? 'أخبرني عن تطبيق TO-Do' : 'Tell me about the TO-Do app',
      action: 'open_todo',
    },
  ];

  const shortcuts: { label: string; icon: React.ReactNode; action: BotActionId }[] = [
    {
      label: isAr ? 'الخدمات المقدّمة' : 'Services',
      icon: <Wrench className="w-3.5 h-3.5 text-live" aria-hidden="true" />,
      action: 'navigate_services',
    },
    {
      label: isAr ? 'كتاب الشهادات' : 'Certificates',
      icon: <Award className="w-3.5 h-3.5 text-accent" aria-hidden="true" />,
      action: 'navigate_certificates',
    },
    {
      label: isAr ? 'آلية العمل' : 'Work Process',
      icon: <Compass className="w-3.5 h-3.5 text-live" aria-hidden="true" />,
      action: 'navigate_process',
    },
    {
      label: isAr ? 'كل المشاريع' : 'All Projects',
      icon: <FolderKanban className="w-3.5 h-3.5 text-accent" aria-hidden="true" />,
      action: 'navigate_projects',
    },
  ];

  return (
    <div className="space-y-4 font-sans text-xs">
      <div className="space-y-2">
        <div className="text-[11px] font-bold text-ink">
          {isAr ? 'مشاريع حية — اسأل أو افتح مباشرة' : 'Live Projects — Ask or Open'}
        </div>
        <div className="space-y-2">
          {projects.map(proj => (
            <div
              key={proj.title}
              className="p-3 rounded-2xl bg-surface border border-border-hairline flex items-center justify-between gap-2"
            >
              <button
                type="button"
                onClick={() => onAsk(proj.query)}
                className="min-w-0 text-start flex-1 cursor-pointer group"
              >
                <div className="text-xs font-bold text-ink group-hover:text-accent transition-colors truncate">
                  {proj.title}
                </div>
                <div className="text-[11px] text-ink-muted font-mono truncate">{proj.tag}</div>
              </button>
              <button
                type="button"
                onClick={() => onExecuteAction(proj.action)}
                aria-label={isAr ? `فتح ${proj.title}` : `Open ${proj.title}`}
                className="min-h-[34px] px-2.5 rounded-lg bg-canvas hover:bg-lime-soft border border-border-hairline hover:border-lime-border text-[11px] font-semibold text-ink inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
              >
                <span>{isAr ? 'فتح' : 'Open'}</span>
                <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-[11px] font-bold text-ink">
          {isAr ? 'تنقل سريع داخل الموقع' : 'Quick Navigation'}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {shortcuts.map(item => (
            <button
              key={item.label}
              type="button"
              onClick={() => onExecuteAction(item.action)}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-surface hover:bg-accent-soft border border-border-hairline hover:border-accent-border text-[11px] font-semibold text-ink flex items-center gap-2 transition-colors cursor-pointer"
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
