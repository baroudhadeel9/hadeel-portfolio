// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { buildCitations, fuseHybridCandidates } from '@/core/rag/retriever';
import { formatVectorLiteral } from '@/core/rag/embeddings';
import { EMBEDDING_DIMENSIONS } from '@/core/ai/config';
import { AgentError } from '@/core/ai/errors';

describe('Hybrid RAG retriever helpers', () => {
  it('fuses vector and lexical candidates via RRF and promotes chunks matching both', () => {
    const vectorRows = [
      {
        chunkId: 'c-1',
        documentId: 'doc-eduhub',
        title: 'EduHub Gaza',
        category: 'project' as const,
        content: 'Pessimistic locking prevents double booking',
        sourceUrl: 'https://gazaeduhub.com',
        score: 0.89,
      },
      {
        chunkId: 'c-2',
        documentId: 'doc-coach',
        title: 'Coach Space',
        category: 'project' as const,
        content: 'Multi-role LMS built with Next.js 15',
        sourceUrl: 'https://coachspace-five.vercel.app/',
        score: 0.82,
      },
    ];

    const lexicalRows = [
      {
        chunkId: 'c-2',
        documentId: 'doc-coach',
        title: 'Coach Space',
        category: 'project' as const,
        content: 'Multi-role LMS built with Next.js 15',
        sourceUrl: 'https://coachspace-five.vercel.app/',
        score: 0.65,
      },
      {
        chunkId: 'c-3',
        documentId: 'doc-skills',
        title: 'Frontend Skills',
        category: 'skill' as const,
        content: 'React 19 and Next.js App Router',
        score: 0.45,
      },
    ];

    const fused = fuseHybridCandidates(vectorRows, lexicalRows, 3);
    expect(fused).toHaveLength(3);
    // c-2 appeared in BOTH vector and lexical results, so RRF boosts it to #1
    expect(fused[0]?.chunkId).toBe('c-2');
    expect(fused[0]?.vectorScore).toBe(0.82);
    expect(fused[0]?.lexicalScore).toBe(0.65);

    const citations = buildCitations(fused);
    expect(citations.map(c => c.documentId)).toEqual(['doc-coach', 'doc-eduhub', 'doc-skills']);
  });

  it('deduplicates citations from multiple chunks belonging to the same document', () => {
    const fused = fuseHybridCandidates(
      [
        {
          chunkId: 'c-a',
          documentId: 'doc-eduhub',
          title: 'EduHub Gaza',
          category: 'project',
          content: 'Chunk A',
          sourceUrl: 'https://gazaeduhub.com',
          score: 0.72,
        },
        {
          chunkId: 'c-b',
          documentId: 'doc-eduhub',
          title: 'EduHub Gaza',
          category: 'project',
          content: 'Chunk B',
          sourceUrl: 'https://gazaeduhub.com',
          score: 0.91,
        },
      ],
      [],
      5
    );

    const citations = buildCitations(fused);
    expect(citations).toHaveLength(1);
    expect(citations[0]?.similarity).toBe(0.91);
  });

  it('formats pgvector literals safely and rejects wrong dimensions or NaN/Infinity', () => {
    const valid = Array.from({ length: EMBEDDING_DIMENSIONS }, (_, i) => i / 1000);
    const literal = formatVectorLiteral(valid);
    expect(literal.startsWith('[0.0000000,')).toBe(true);
    expect(literal.endsWith(']')).toBe(true);

    expect(() => formatVectorLiteral([0.1, 0.2])).toThrowError(AgentError);
    const bad = [...valid];
    bad[0] = Number.NaN;
    expect(() => formatVectorLiteral(bad)).toThrowError(AgentError);
  });
});
