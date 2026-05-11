import { Octokit } from '@octokit/rest';
import { tokenRotator } from './token-rotator';
import { logger } from '../logger';

export interface GitHubRepo {
  id: number;
  full_name: string;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics: string[];
  license: { spdx_id: string } | null;
  default_branch: string;
  size: number;
  open_issues_count: number;
  pushed_at: string | null;
  updated_at: string | null;
}

export interface GitHubContent {
  hasDockerfile: boolean;
  hasCiCd: boolean;
  packageJson: Record<string, unknown> | null;
  requirementsTxt: string | null;
}

function buildOctokit(token: string): Octokit {
  return new Octokit({
    auth: token || undefined,
    throttle: {
      onRateLimit: (retryAfter: number, options: { method: string; url: string }, _octokit: unknown, retryCount: number) => {
        logger.warn('GitHub rate limit hit', { retryAfter, url: options.url, retryCount });
        return retryCount < 2;
      },
      onSecondaryRateLimit: (_retryAfter: number, options: { method: string; url: string }) => {
        logger.warn('GitHub secondary rate limit hit', { url: options.url });
        return false;
      },
    },
  } as ConstructorParameters<typeof Octokit>[0]);
}

export async function fetchRepoMetadata(owner: string, repo: string): Promise<GitHubRepo> {
  const token = tokenRotator.getToken();
  const octokit = buildOctokit(token);

  const { data, headers } = await octokit.repos.get({ owner, repo });

  tokenRotator.updateRateLimitHeaders(token, {
    'x-ratelimit-remaining': headers['x-ratelimit-remaining'],
    'x-ratelimit-reset': headers['x-ratelimit-reset'],
  });

  const topicsRes = await octokit.repos.getAllTopics({ owner, repo });

  return {
    id: data.id,
    full_name: data.full_name,
    name: data.name,
    description: data.description ?? null,
    html_url: data.html_url,
    stargazers_count: data.stargazers_count,
    forks_count: data.forks_count,
    language: data.language ?? null,
    topics: topicsRes.data.names ?? [],
    license: data.license ? { spdx_id: data.license.spdx_id ?? 'UNKNOWN' } : null,
    default_branch: data.default_branch,
    size: data.size,
    open_issues_count: data.open_issues_count,
    pushed_at: data.pushed_at ?? null,
    updated_at: data.updated_at ?? null,
  };
}

export async function fetchRepoContent(owner: string, repo: string, branch: string): Promise<GitHubContent> {
  const token = tokenRotator.getToken();
  const octokit = buildOctokit(token);

  const checkFile = async (path: string): Promise<string | null> => {
    try {
      const { data } = await octokit.repos.getContent({ owner, repo, path, ref: branch });
      if (!Array.isArray(data) && data.type === 'file' && 'content' in data && data.content) {
        return Buffer.from(data.content, 'base64').toString('utf8');
      }
    } catch {
      // file not found
    }
    return null;
  };

  const [dockerfileRaw, packageJsonRaw, requirementsTxt, githubWorkflow] = await Promise.allSettled([
    checkFile('Dockerfile'),
    checkFile('package.json'),
    checkFile('requirements.txt'),
    checkFile('.github/workflows'),
  ]);

  const hasDockerfile = dockerfileRaw.status === 'fulfilled' && dockerfileRaw.value !== null;
  const hasCiCd = (githubWorkflow.status === 'fulfilled' && githubWorkflow.value !== null)
    || (await checkFile('.travis.yml') !== null)
    || (await checkFile('.circleci/config.yml') !== null);

  let packageJson: Record<string, unknown> | null = null;
  if (packageJsonRaw.status === 'fulfilled' && packageJsonRaw.value) {
    try {
      packageJson = JSON.parse(packageJsonRaw.value) as Record<string, unknown>;
    } catch {
      logger.debug('Failed to parse package.json', { owner, repo });
    }
  }

  return {
    hasDockerfile,
    hasCiCd,
    packageJson,
    requirementsTxt: requirementsTxt.status === 'fulfilled' ? requirementsTxt.value : null,
  };
}

export async function fetchContributorCount(owner: string, repo: string): Promise<number> {
  const token = tokenRotator.getToken();
  const octokit = buildOctokit(token);

  try {
    const { data } = await octokit.repos.listContributors({ owner, repo, per_page: 1, anon: 'false' });
    const linkHeader = (data as unknown as { headers?: { link?: string } }).headers?.link;
    if (linkHeader) {
      const match = /page=(\d+)>; rel="last"/.exec(linkHeader);
      if (match?.[1]) return parseInt(match[1], 10);
    }
    return Array.isArray(data) ? data.length : 0;
  } catch {
    return 0;
  }
}
