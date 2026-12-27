import { z } from 'zod';
import { AgentError } from '../ai/errors';
import { getServerEnv } from '../env';
import type { DraftKnowledgeDocument } from './types';

const GitHubRepoSchema = z.object({
  name: z.string(),
  full_name: z.string(),
  description: z.string().nullable().optional(),
  html_url: z.string().url(),
  homepage: z.string().nullable().optional(),
  language: z.string().nullable().optional(),
  topics: z.array(z.string()).optional(),
  stargazers_count: z.number().optional(),
  fork: z.boolean().optional(),
  private: z.boolean().optional(),
  updated_at: z.string().optional(),
});

const GITHUB_NAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9._-]{0,98}[a-zA-Z0-9])?$/;

export interface FetchGitHubOptions {
  /** Explicit allow-listed owner/repo pairs (e.g. `baroudhadeel9/EduHub`). */
  repos: readonly string[];
  /** Include private repos (requires read-only `GITHUB_TOKEN`; stored as `private` unless explicitly flagged). */
  includePrivate?: boolean;
  /** Optional override for read-only token and fetch (useful in unit tests). */
  token?: string;
  fetchImpl?: typeof fetch;
}

export function validateRepoSlug(slug: string): { owner: string; repo: string } {
  const parts = slug.trim().split('/');
  const owner = parts[0];
  const repo = parts[1];
  if (
    parts.length !== 2 ||
    !owner ||
    !repo ||
    !GITHUB_NAME_REGEX.test(owner) ||
    !GITHUB_NAME_REGEX.test(repo)
  ) {
    throw new AgentError('VALIDATION_ERROR', `Invalid GitHub repository slug: ${slug}`);
  }
  return { owner, repo };
}

function buildGitHubHeaders(token?: string): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'hadeel-portfolio-ai-agent',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Fetches repository metadata and README markdown from GitHub's official REST API.
 * Strictly validates repo slugs so no SSRF or arbitrary URL requests can occur.
 * Private repos are ALWAYS marked `visibility: 'private'` so they are never leaked to visitors.
 */
export async function fetchGitHubKnowledgeDocuments(
  options: FetchGitHubOptions
): Promise<DraftKnowledgeDocument[]> {
  const env = getServerEnv();
  const token = options.token ?? env.GITHUB_TOKEN;
  const doFetch = options.fetchImpl ?? fetch;
  const headers = buildGitHubHeaders(token);
  const documents: DraftKnowledgeDocument[] = [];

  for (const slug of options.repos) {
    const { owner, repo } = validateRepoSlug(slug);
    const repoRes = await doFetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers,
      signal: AbortSignal.timeout(12_000),
    });

    if (!repoRes.ok) {
      console.warn(`GitHub repo fetch skipped (${owner}/${repo}): HTTP ${repoRes.status}`);
      continue;
    }

    const parsed = GitHubRepoSchema.safeParse(await repoRes.json());
    if (!parsed.success) continue;
    const meta = parsed.data;

    if (meta.private && !options.includePrivate) {
      continue;
    }

    let readmeText = '';
    const readmeRes = await doFetch(`https://api.github.com/repos/${owner}/${repo}/readme`, {
      headers: { ...headers, Accept: 'application/vnd.github.raw+json' },
      signal: AbortSignal.timeout(12_000),
    });
    if (readmeRes.ok) {
      readmeText = (await readmeRes.text()).slice(0, 20_000);
    }

    const content = [
      `# GitHub Repository: ${meta.full_name}`,
      meta.description ? `Description: ${meta.description}` : null,
      meta.language ? `Primary Language: ${meta.language}` : null,
      meta.topics?.length ? `Topics: ${meta.topics.join(', ')}` : null,
      meta.homepage ? `Live Homepage: ${meta.homepage}` : null,
      meta.updated_at ? `Last Updated: ${meta.updated_at}` : null,
      readmeText ? `## README\n${readmeText}` : null,
    ]
      .filter((line): line is string => Boolean(line))
      .join('\n\n');

    documents.push({
      sourceType: 'github',
      externalKey: `github:${meta.full_name.toLowerCase()}`,
      title: `GitHub: ${meta.full_name}`,
      content,
      language: 'both',
      // Defense-in-depth: private repos are NEVER auto-exposed to public RAG retrieval
      visibility: meta.private ? 'private' : 'public',
      category: 'project',
      sourceUrl: meta.html_url,
      metadata: {
        repo: meta.full_name,
        primaryLanguage: meta.language ?? null,
        topics: meta.topics ?? [],
        homepage: meta.homepage ?? null,
        private: Boolean(meta.private),
      },
    });
  }

  return documents;
}
