// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import { buildPortfolioKnowledgeDocuments } from '@/core/rag/portfolio-source';
import { fetchGitHubKnowledgeDocuments, validateRepoSlug } from '@/core/rag/github-source';
import { MAX_PDF_BYTES, validatePdfBuffer } from '@/core/rag/pdf-source';
import { AgentError } from '@/core/ai/errors';

describe('RAG ingestion sources', () => {
  it('maps real portfolio JSON files into public bilingual knowledge documents', () => {
    const docs = buildPortfolioKnowledgeDocuments('https://hadeel-portfolio-pied.vercel.app');
    const keys = docs.map(d => d.externalKey);

    expect(keys).toContain('portfolio:profile');
    expect(keys).toContain('portfolio:project:eduhub-gaza');
    expect(keys).toContain('portfolio:project:coach-space');
    expect(keys).toContain('portfolio:project:todo-app');
    expect(keys).toContain('portfolio:certificate:taqat-codemap-architecture');
    expect(keys).toContain('portfolio:services-and-process');

    // Every published portfolio document is marked public and grounded in real URLs
    expect(docs.every(d => d.visibility === 'public' && d.sourceType === 'portfolio_json')).toBe(
      true
    );
    const eduhub = docs.find(d => d.externalKey === 'portfolio:project:eduhub-gaza');
    expect(eduhub?.sourceUrl).toBe('https://gazaeduhub.com');
    expect(eduhub?.content).toContain('lockForUpdate');
  });

  it('validates GitHub repo slugs against SSRF or path traversal', () => {
    expect(validateRepoSlug('baroudhadeel9/EduHub')).toEqual({
      owner: 'baroudhadeel9',
      repo: 'EduHub',
    });
    expect(() => validateRepoSlug('../../etc/passwd')).toThrowError(AgentError);
    expect(() => validateRepoSlug('https://evil.com/repo')).toThrowError(AgentError);
  });

  it('fetches GitHub metadata + README and forces private repos to visibility=private', async () => {
    const mockFetch = vi.fn<typeof fetch>(async input => {
      const url = String(input);
      if (url.endsWith('/repos/baroudhadeel9/EduHub')) {
        return new Response(
          JSON.stringify({
            name: 'EduHub',
            full_name: 'baroudhadeel9/EduHub',
            description: 'Co-working seat booking system',
            html_url: 'https://github.com/baroudhadeel9/EduHub',
            homepage: 'https://gazaeduhub.com',
            language: 'TypeScript',
            topics: ['nextjs', 'laravel'],
            private: false,
          }),
          { status: 200 }
        );
      }
      if (url.endsWith('/repos/baroudhadeel9/EduHub/readme')) {
        return new Response('# EduHub\nReal-time seat reservations.', { status: 200 });
      }
      if (url.endsWith('/repos/baroudhadeel9/PrivateLab')) {
        return new Response(
          JSON.stringify({
            name: 'PrivateLab',
            full_name: 'baroudhadeel9/PrivateLab',
            html_url: 'https://github.com/baroudhadeel9/PrivateLab',
            private: true,
          }),
          { status: 200 }
        );
      }
      return new Response('Not found', { status: 404 });
    });

    const docs = await fetchGitHubKnowledgeDocuments({
      repos: ['baroudhadeel9/EduHub', 'baroudhadeel9/PrivateLab'],
      includePrivate: true,
      fetchImpl: mockFetch,
    });

    expect(docs).toHaveLength(2);
    expect(docs[0]?.visibility).toBe('public');
    expect(docs[0]?.content).toContain('Real-time seat reservations.');
    expect(docs[1]?.visibility).toBe('private');
  });

  it('validates PDF magic bytes and size limit before parsing', () => {
    expect(() => validatePdfBuffer(new Uint8Array([]))).toThrowError(AgentError);
    expect(() => validatePdfBuffer(new TextEncoder().encode('not a pdf file'))).toThrowError(
      AgentError
    );
    expect(() => validatePdfBuffer(new Uint8Array(MAX_PDF_BYTES + 1))).toThrowError(AgentError);
    expect(() => validatePdfBuffer(new TextEncoder().encode('%PDF-1.7 sample'))).not.toThrow();
  });
});
