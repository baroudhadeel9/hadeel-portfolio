import { createHash } from 'node:crypto';
import type { ChunkOptions, TextChunk } from './types';

const DEFAULT_MAX_CHARS = 1100;
const DEFAULT_OVERLAP_CHARS = 160;

/**
 * Estimates token count conservatively across mixed Arabic and English text.
 * Arabic typically tokenizes at slightly fewer characters per token than English.
 */
export function estimateTokenCount(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  const arabicChars = (cleaned.match(/[\u0600-\u06FF]/g) ?? []).length;
  const nonArabicChars = cleaned.length - arabicChars;
  return Math.max(1, Math.ceil(arabicChars / 2.6 + nonArabicChars / 3.8));
}

/**
 * Computes a deterministic SHA-256 content hash for idempotent ingestion skipping.
 */
export function computeContentHash(content: string): string {
  return createHash('sha256').update(normalizeDocumentText(content), 'utf8').digest('hex');
}

/**
 * Cleans control characters, Windows CRLFs, and excessive blank lines while preserving
 * Markdown headings, bullets, and bilingual paragraph boundaries.
 */
export function normalizeDocumentText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\uFEFF]/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function splitLongBlock(block: string, maxChars: number): string[] {
  if (block.length <= maxChars) return [block];

  const pieces: string[] = [];
  const sentences = block.split(/(?<=[.!?؟۔;\n])\s+/);
  let current = '';

  for (const sentence of sentences) {
    if (!sentence) continue;
    if (sentence.length > maxChars) {
      if (current) {
        pieces.push(current.trim());
        current = '';
      }
      // Hard-slice oversized uninterrupted runs (e.g., long URLs or minified text)
      for (let i = 0; i < sentence.length; i += maxChars) {
        pieces.push(sentence.slice(i, i + maxChars).trim());
      }
      continue;
    }

    const candidate = current ? `${current} ${sentence}` : sentence;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) pieces.push(current.trim());
      current = sentence;
    }
  }

  if (current.trim()) {
    pieces.push(current.trim());
  }

  return pieces;
}

/**
 * Splits a bilingual (Arabic/English) Markdown or plain-text document into overlapping
 * semantic chunks ready for embedding and full-text search indexing.
 */
export function chunkDocumentText(raw: string, options: ChunkOptions = {}): TextChunk[] {
  const maxChars = Math.max(200, options.maxChars ?? DEFAULT_MAX_CHARS);
  const overlapChars = Math.max(
    0,
    Math.min(options.overlapChars ?? DEFAULT_OVERLAP_CHARS, Math.floor(maxChars / 2))
  );
  const normalized = normalizeDocumentText(raw);

  if (!normalized) return [];

  const blocks = normalized
    .split(/\n{2,}/)
    .flatMap(block => splitLongBlock(block.trim(), maxChars))
    .filter(Boolean);

  const chunks: TextChunk[] = [];
  let buffer = '';

  const flush = () => {
    const content = buffer.trim();
    if (!content) return;
    chunks.push({
      index: chunks.length,
      content,
      tokenCount: estimateTokenCount(content),
      metadata: { ...(options.metadata ?? {}) },
    });
  };

  for (const block of blocks) {
    const candidate = buffer ? `${buffer}\n\n${block}` : block;
    if (candidate.length <= maxChars) {
      buffer = candidate;
      continue;
    }

    flush();

    if (overlapChars > 0 && buffer.length > 0) {
      const tail = buffer.slice(-overlapChars).trimStart();
      const overlapWithBlock = `${tail}\n\n${block}`;
      buffer = overlapWithBlock.length <= maxChars ? overlapWithBlock : block;
    } else {
      buffer = block;
    }
  }

  flush();
  return chunks;
}
