'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Atom, Palette, FileCode, Languages, Braces, Gauge, Database, Server, Terminal,
  Code2, Blocks, GitBranch, Layers, BrainCircuit, Bot, Sparkles, Cpu, ChevronRight, Layout
} from 'lucide-react';
import type { SkillDetail } from './types';

export interface VariantProps {
  isAr: boolean;
  groups: SkillDetail[][];
  categoryNames: { ar: string; en: string }[];
  onInspect: (skill: SkillDetail) => void;
}

const ACCENTS = [
  { hex: '#b45f3c', soft: 'rgba(180,95,60,0.12)', ring: 'rgba(180,95,60,0.30)', from: '#c9744d', to: '#9a4f2e' },
  { hex: '#5f7a56', soft: 'rgba(95,122,86,0.12)', ring: 'rgba(95,122,86,0.30)', from: '#7a9470', to: '#4f6847' },
  { hex: '#a9741a', soft: 'rgba(169,116,26,0.12)', ring: 'rgba(169,116,26,0.30)', from: '#d09a35', to: '#a9741a' },
  { hex: '#8a5a6e', soft: 'rgba(138,90,110,0.12)', ring: 'rgba(138,90,110,0.30)', from: '#a8788c', to: '#7a4a5f' }
];
const CAT_ICONS = [Bot, Layout, Server, Cpu];

function skillIcon(name: string) {
  const n = name.toLowerCase();
  if (n.includes('agent') || n.includes('llm')) return BrainCircuit;
  if (n.includes('prompt') || n.includes('automation')) return Sparkles;
  if (n.includes('react')) return Atom;
  if (n.includes('tailwind')) return Palette;
  if (n.includes('typescript')) return FileCode;
  if (n.includes('i18n')) return Languages;
  if (n.includes('javascript')) return Braces;
  if (n.includes('state')) return Gauge;
  if (n.includes('supabase')) return Database;
  if (n.includes('laravel')) return Server;
  if (n.includes('node')) return Terminal;
  if (n.includes('python')) return Code2;
  if (n.includes('git')) return GitBranch;
  if (n.includes('scalable')) return Layers;
  return Blocks;
}

const glass = 'border border-[#e0d3b8] bg-[#fbf6ea]';

/* ---------- C: bento of grouped chip clouds ---------- */
export const SkillsBento: React.FC<VariantProps> = ({ isAr, groups, categoryNames, onInspect }) => {
  return (
    <div className="columns-1 lg:columns-2 gap-4 sm:gap-5 [&>*]:mb-4 sm:[&>*]:mb-5">
      {groups.map((g, i) => {
        const a = ACCENTS[i % 4]!;
        const Icon = CAT_ICONS[i % 4]!;
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className={`relative overflow-hidden rounded-3xl p-5 sm:p-6 break-inside-avoid ${glass}`}
          >
            <div className="absolute -top-16 -start-10 w-56 h-56 rounded-full blur-3xl opacity-20" style={{ background: a.from }} />
            <div className="relative flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${a.from}, ${a.to})` }}>
                  <Icon className="w-5 h-5 text-white" />
                </span>
                <h3 className="text-base sm:text-lg font-black text-[#241c13] font-tajawal leading-tight">{isAr ? categoryNames[i]?.ar : categoryNames[i]?.en}</h3>
              </div>
            </div>
            <div className="relative mt-5 flex flex-wrap gap-2">
              {g.map((s) => {
                const Ic = skillIcon(s.name);
                return (
                  <button
                    key={s.id}
                    onClick={() => onInspect(s)}
                    className="inline-flex items-center gap-2 rounded-full ps-2.5 pe-3 py-1.5 text-xs font-ibm text-[#33291d] hover:text-[#241c13] transition-colors"
                    style={{ background: a.soft, border: `1px solid ${a.ring}` }}
                  >
                    <Ic className="w-3.5 h-3.5" style={{ color: a.hex }} />
                    <span className="font-semibold">{s.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="relative mt-4 flex items-center gap-1.5 text-xs text-[#6f614d] font-ibm">
              <span>{isAr ? 'اضغط على أي مهارة للتفاصيل' : 'Tap a skill for details'}</span>
              <ChevronRight className={`w-3 h-3 ${isAr ? 'rotate-180' : ''}`} />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
