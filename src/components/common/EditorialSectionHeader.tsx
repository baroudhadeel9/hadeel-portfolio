'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { SparkleStar } from '@/components/common/BrandMonogram';

interface EditorialSectionHeaderProps {
  /** Two-digit chapter index, e.g. "01", "02", "03", "04" */
  index: string;
  /** Short eyebrow label */
  eyebrow: string;
  /** Primary upright ink title segment */
  titleLead: string;
  /** Secondary italic Plum title segment */
  titleAccent: string;
  /** Concise supporting paragraph */
  subtitle: string;
  /** Optional right/end action slot (e.g. view toggle or count) */
  actionSlot?: React.ReactNode;
}

/**
 * Editorial chapter header matching the Hero's Playfair Display upright + italic Plum
 * rhythm, numbered index rule, and botanical lime sparkle signature.
 */
export const EditorialSectionHeader: React.FC<EditorialSectionHeaderProps> = ({
  index,
  eyebrow,
  titleLead,
  titleAccent,
  subtitle,
  actionSlot,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="mb-12 sm:mb-14 space-y-5"
    >
      {/* Index Eyebrow + Hairline Editorial Rule */}
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-2 text-xs font-mono font-bold text-accent-ink tracking-[0.14em] uppercase shrink-0">
          <SparkleStar className="w-3 h-3 shrink-0" />
          <span>{index}</span>
          <span className="text-border-strong" aria-hidden="true">
            /
          </span>
          <span className="font-sans tracking-[0.12em]">{eyebrow}</span>
        </span>
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="h-px flex-1 bg-border-hairline origin-left rtl:origin-right"
          aria-hidden="true"
        />
      </div>

      {/* Split Editorial Title & Subtitle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-end">
        <div className="lg:col-span-7">
          <h2 className="font-display tracking-[-0.025em] text-3xl sm:text-4xl lg:text-[3.1rem] leading-[1.08] break-words">
            <span className="font-bold text-ink">{titleLead} </span>
            <span className="font-medium italic rtl:not-italic text-accent">{titleAccent}</span>
          </h2>
        </div>

        <div className="lg:col-span-5 flex flex-col lg:items-end gap-4">
          <p className="text-ink-muted text-sm sm:text-base leading-relaxed font-sans lg:text-end max-w-md">
            {subtitle}
          </p>
          {actionSlot && <div className="flex items-center">{actionSlot}</div>}
        </div>
      </div>
    </motion.div>
  );
};
