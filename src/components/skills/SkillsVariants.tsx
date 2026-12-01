'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  { hex: '#8b9bff', soft: 'rgba(139,155,255,0.14)', ring: 'rgba(139,155,255,0.35)', from: '#6366f1', to: '#a78bfa' },
  { hex: '#38bdf8', soft: 'rgba(56,189,248,0.14)', ring: 'rgba(56,189,248,0.35)', from: '#0ea5e9', to: '#6366f1' },
  { hex: '#34d399', soft: 'rgba(52,211,153,0.14)', ring: 'rgba(52,211,153,0.35)', from: '#10b981', to: '#38bdf8' },
  { hex: '#fbbf24', soft: 'rgba(251,191,36,0.14)', ring: 'rgba(251,191,36,0.35)', from: '#f59e0b', to: '#f472b6' }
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

const lvl = (s: SkillDetail, isAr: boolean) => (isAr ? s.levelAr : s.level);
const app = (s: SkillDetail, isAr: boolean) => (isAr ? s.application.ar : s.application.en);
const glass = 'border border-white/10 bg-white/[0.04] backdrop-blur-sm';

/* ---------- A: icon cards grid with category filter ---------- */
export const VariantA: React.FC<VariantProps> = ({ isAr, groups, categoryNames, onInspect }) => {
  const [active, setActive] = useState<number | null>(null);
  const items = groups.flatMap((g, ci) => g.map((s) => ({ s, ci }))).filter((x) => active === null || x.ci === active);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-center gap-2 font-ibm text-xs sm:text-sm">
        {[null, 0, 1, 2, 3].map((k) => {
          const on = active === k;
          return (
            <button
              key={String(k)}
              onClick={() => setActive(k)}
              className={`px-4 py-1.5 rounded-full border transition-all ${on ? 'font-bold' : 'border-white/15 text-white/70 hover:text-white hover:border-white/40'}`}
              style={on ? { background: '#8b9bff', borderColor: '#8b9bff', color: '#0a0f1e' } : undefined}
            >
              {k === null ? (isAr ? 'الكل' : 'All') : isAr ? categoryNames[k]?.ar : categoryNames[k]?.en}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {items.map(({ s, ci }) => {
          const a = ACCENTS[ci % 4]!;
          const Icon = skillIcon(s.name);
          const r = 20;
          const c = 2 * Math.PI * r;
          return (
            <motion.button
              key={s.id}
              layout
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              onClick={() => onInspect(s)}
              className={`group relative text-start rounded-2xl p-4 ${glass} hover:-translate-y-1 transition-transform overflow-hidden`}
              style={{ boxShadow: `inset 0 0 0 1px transparent` }}
            >
              <div className="absolute -top-10 -end-10 w-28 h-28 rounded-full blur-2xl opacity-40 group-hover:opacity-80 transition-opacity" style={{ background: a.soft.replace('0.14', '0.9') }} />
              <div className="relative flex items-start justify-between">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${a.from}, ${a.to})` }}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="relative w-12 h-12">
                  <svg viewBox="0 0 48 48" className="w-12 h-12 -rotate-90">
                    <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
                    <circle cx="24" cy="24" r={r} fill="none" stroke={a.hex} strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - s.percent / 100)} />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-[11px] font-mono font-bold text-white">{s.percent}</span>
                </div>
              </div>
              <h4 className="relative mt-3 text-sm font-bold text-white font-ibm leading-snug min-h-[2.5rem]">{s.name}</h4>
              <p className="relative mt-1 text-[11px] text-white/60 font-ibm line-clamp-2 min-h-[2rem]">{app(s, isAr)}</p>
              <span className="relative mt-3 inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md" style={{ background: a.soft, color: a.hex }}>{lvl(s, isAr)}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- B: vertical tabs + large animated proficiency bars ---------- */
export const VariantB: React.FC<VariantProps> = ({ isAr, groups, categoryNames, onInspect }) => {
  const [tab, setTab] = useState(0);
  const a = ACCENTS[tab % 4]!;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-4 sm:gap-6">
      <div className="flex lg:flex-col gap-2 overflow-x-auto">
        {groups.map((g, i) => {
          const ac = ACCENTS[i % 4]!;
          const Icon = CAT_ICONS[i % 4]!;
          const on = tab === i;
          return (
            <button
              key={i}
              onClick={() => setTab(i)}
              className={`flex items-center gap-3 text-start rounded-2xl px-4 py-3.5 transition-all shrink-0 ${on ? 'bg-white/[0.08]' : 'bg-transparent hover:bg-white/[0.04]'}`}
              style={{ border: `1px solid ${on ? ac.ring : 'rgba(255,255,255,0.08)'}` }}
            >
              <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: ac.soft }}>
                <Icon className="w-5 h-5" style={{ color: ac.hex }} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-white font-tajawal">{isAr ? categoryNames[i]?.ar : categoryNames[i]?.en}</span>
                <span className="block text-[11px] text-white/50 font-ibm">{g.length} {isAr ? 'مهارات' : 'skills'}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className={`rounded-3xl p-5 sm:p-7 ${glass}`}>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-5">
            {(groups[tab] || []).map((s, i) => (
              <button key={s.id} onClick={() => onInspect(s)} className="group w-full text-start block">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm sm:text-base font-bold text-white font-ibm group-hover:underline underline-offset-4">{s.name}</span>
                  <span className="text-sm font-mono font-bold" style={{ color: a.hex }}>{s.percent}%</span>
                </div>
                <div className="flex items-center justify-between gap-3 mt-0.5">
                  <span className="text-[11px] sm:text-xs text-white/55 font-ibm truncate">{app(s, isAr)}</span>
                  <span className="text-[10px] uppercase tracking-wider text-white/45 font-ibm shrink-0">{lvl(s, isAr)}</span>
                </div>
                <div className="mt-2 h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${s.percent}%` }}
                    transition={{ duration: 0.9, delay: i * 0.07, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${a.from}, ${a.to})`, boxShadow: `0 0 14px ${a.ring}` }}
                  />
                </div>
              </button>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

/* ---------- C: bento of grouped chip clouds ---------- */
export const VariantC: React.FC<VariantProps> = ({ isAr, groups, categoryNames, onInspect }) => {
  const span = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7'];
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
      {groups.map((g, i) => {
        const a = ACCENTS[i % 4]!;
        const Icon = CAT_ICONS[i % 4]!;
        const avg = Math.round(g.reduce((t, s) => t + s.percent, 0) / Math.max(g.length, 1));
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className={`${span[i % 4]} relative overflow-hidden rounded-3xl p-5 sm:p-6 ${glass}`}
          >
            <div className="absolute -top-16 -start-10 w-56 h-56 rounded-full blur-3xl opacity-30" style={{ background: a.from }} />
            <div className="relative flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${a.from}, ${a.to})` }}>
                  <Icon className="w-5 h-5 text-white" />
                </span>
                <h3 className="text-base sm:text-lg font-black text-white font-tajawal leading-tight">{isAr ? categoryNames[i]?.ar : categoryNames[i]?.en}</h3>
              </div>
              <div className="text-end shrink-0">
                <div className="text-3xl font-black font-mono leading-none" style={{ color: a.hex }}>{avg}<span className="text-base">%</span></div>
                <div className="text-[10px] text-white/45 font-ibm mt-1">{isAr ? 'متوسط الإتقان' : 'avg. mastery'}</div>
              </div>
            </div>
            <div className="relative mt-5 flex flex-wrap gap-2">
              {g.map((s) => {
                const Ic = skillIcon(s.name);
                const top = s.percent >= 95;
                return (
                  <button
                    key={s.id}
                    onClick={() => onInspect(s)}
                    className="inline-flex items-center gap-2 rounded-full ps-2.5 pe-3 py-1.5 text-xs font-ibm text-white/90 hover:text-white transition-colors"
                    style={{ background: top ? a.soft : 'rgba(255,255,255,0.05)', border: `1px solid ${top ? a.ring : 'rgba(255,255,255,0.1)'}` }}
                  >
                    <Ic className="w-3.5 h-3.5" style={{ color: a.hex }} />
                    <span className="font-semibold">{s.name}</span>
                    <span className="font-mono text-[10px]" style={{ color: a.hex }}>{s.percent}</span>
                  </button>
                );
              })}
            </div>
            <div className="relative mt-4 flex items-center gap-1.5 text-[11px] text-white/45 font-ibm">
              <span>{isAr ? 'اضغط على أي مهارة للتفاصيل' : 'Tap a skill for details'}</span>
              <ChevronRight className={`w-3 h-3 ${isAr ? 'rotate-180' : ''}`} />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
