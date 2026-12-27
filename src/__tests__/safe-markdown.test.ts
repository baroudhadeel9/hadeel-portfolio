import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { SafeMarkdown } from '@/components/agent/SafeMarkdown';
import { AgentJobMatchCard } from '@/components/agent/AgentJobMatchCard';

describe('Phase 4 agent UI rendering & XSS safety', () => {
  it('renders Markdown formatting and fenced code blocks without raw HTML execution', () => {
    const html = renderToStaticMarkup(
      React.createElement(SafeMarkdown, {
        content:
          '### Architecture\n\nUses **PostgreSQL** and `pgvector`.\n\n```ts\nconst x = 1;\n```\n\n<script>alert(1)</script>',
        copyLabel: 'Copy',
        copiedLabel: 'Copied',
      })
    );

    expect(html).toContain('<h4');
    expect(html).toContain('<strong');
    expect(html).toContain('pgvector');
    expect(html).toContain('const x = 1;');
    // Script tags MUST be escaped, never injected as live HTML elements
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('allows https links and strips dangerous javascript: URLs', () => {
    const html = renderToStaticMarkup(
      React.createElement(SafeMarkdown, {
        content: 'Visit [EduHub](https://gazaeduhub.com) or [Bad](javascript:alert(1)).',
        copyLabel: 'Copy',
        copiedLabel: 'Copied',
      })
    );

    expect(html).toContain('href="https://gazaeduhub.com"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('Bad');
  });

  it('renders honest job-fit matches and gaps cleanly', () => {
    const html = renderToStaticMarkup(
      React.createElement(AgentJobMatchCard, {
        report: {
          summary: 'Matched 1 of 2 requirement(s) (50%).',
          matched: [{ requirement: 'Next.js', evidence: 'Used in EduHub Gaza.' }],
          gaps: ['Docker — not listed in verified portfolio projects.'],
          supportingProjects: [
            {
              id: 'eduhub-gaza',
              title: 'EduHub Gaza',
              liveUrl: 'https://gazaeduhub.com',
              matchedTech: ['Next.js 16'],
            },
          ],
          relevantCertificates: [{ id: 'taqat', title: 'CodeMap 2026', issuer: 'TAQAT' }],
          coveragePercent: 50,
        },
        labels: {
          matchedSkills: 'Verified Matches',
          gaps: 'Honest Gaps',
          supportingProjects: 'Supporting Projects',
          relevantCerts: 'Relevant Credentials',
          matchScore: 'Coverage',
        },
      })
    );

    expect(html).toContain('50%');
    expect(html).toContain('Next.js');
    expect(html).toContain('Docker');
    expect(html).toContain('EduHub Gaza');
    expect(html).toContain('CodeMap 2026');
  });
});
