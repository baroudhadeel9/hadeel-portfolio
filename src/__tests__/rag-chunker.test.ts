// @vitest-environment node
import { describe, it, expect } from 'vitest';
import {
  chunkDocumentText,
  computeContentHash,
  estimateTokenCount,
  normalizeDocumentText,
} from '@/core/rag/chunker';

describe('RAG chunker & normalization', () => {
  it('normalizes CRLF, zero-width chars, and excessive blank lines', () => {
    const cleaned = normalizeDocumentText('Line 1\r\n\r\n\r\n\r\nLine 2\u200B   \nLine 3');
    expect(cleaned).toBe('Line 1\n\nLine 2\nLine 3');
  });

  it('produces deterministic SHA-256 content hashes regardless of line-ending style', () => {
    expect(computeContentHash('Hello\r\nWorld')).toBe(computeContentHash('Hello\nWorld'));
  });

  it('estimates higher token density for Arabic text than ASCII', () => {
    const arTokens = estimateTokenCount('مرحبا بكم في موقع المهندسة هديل بارود لتطوير الأنظمة');
    const enTokens = estimateTokenCount('Welcome to Hadeel Baroud engineering portfolio app');
    expect(arTokens).toBeGreaterThan(enTokens);
  });

  it('splits long bilingual documents into overlapping bounded chunks', () => {
    const paragraph =
      'EduHub Gaza uses PostgreSQL pessimistic locking (lockForUpdate) to prevent double-booked seats during peak hours. ' +
      'تعتمد منصة إديوهب غزة على الطاقة الشمسية وتفحص قدرة شاحن اللابتوب لحماية البطاريات.';
    const longDoc = Array.from(
      { length: 12 },
      (_, idx) => `## Section ${idx + 1}\n${paragraph}`
    ).join('\n\n');

    const chunks = chunkDocumentText(longDoc, { maxChars: 550, overlapChars: 100 });
    expect(chunks.length).toBeGreaterThan(3);
    expect(chunks.every((c, idx) => c.index === idx)).toBe(true);
    expect(chunks.every(c => c.content.length <= 550)).toBe(true);
    expect(chunks.every(c => c.tokenCount > 0)).toBe(true);
  });

  it('hard-slices oversized unbroken strings cleanly without infinite loops', () => {
    const blob = 'a'.repeat(1200);
    const chunks = chunkDocumentText(blob, { maxChars: 300, overlapChars: 50 });
    expect(chunks.length).toBeGreaterThanOrEqual(4);
    expect(chunks.every(c => c.content.length <= 300)).toBe(true);
  });

  it('returns empty array for blank content', () => {
    expect(chunkDocumentText('   \n\n  ')).toEqual([]);
  });
});
