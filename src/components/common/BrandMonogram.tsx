import React from 'react';
import Image from 'next/image';

interface SparkleStarProps {
  className?: string;
  color?: string;
}

/**
 * Signature 4-point botanical lime sparkle star matching the official HB logo.
 */
export const SparkleStar: React.FC<SparkleStarProps> = ({
  className = 'w-3.5 h-3.5',
  color = '#B7CE76',
}) => (
  <svg viewBox="0 0 24 24" fill={color} className={className} aria-hidden="true">
    <path d="M12 1.5C12.9 7.6 16.4 11.1 22.5 12C16.4 12.9 12.9 16.4 12 22.5C11.1 16.4 7.6 12.9 1.5 12C7.6 11.1 11.1 7.6 12 1.5Z" />
  </svg>
);

interface BrandMonogramProps {
  variant?: 'light' | 'dark';
  className?: string;
  priority?: boolean;
}

/**
 * Renders the official transparent Hadeel Baroud orbital HB logo mark.
 * - variant="light": Dusty plum (#7A5179) + lime (#B7CE76) for warm cream backgrounds.
 * - variant="dark": Warm cream (#F7EEE6) + lime (#B7CE76) for dusty plum backgrounds.
 */
export const BrandMonogram: React.FC<BrandMonogramProps> = ({
  variant = 'light',
  className = 'w-11 h-auto',
  priority = false,
}) => (
  <Image
    src={variant === 'dark' ? '/brand/hb-logo-cream.png' : '/brand/hb-logo-plum.png'}
    alt="HB — Hadeel Baroud"
    width={764}
    height={686}
    priority={priority}
    className={`object-contain select-none ${className}`}
  />
);
