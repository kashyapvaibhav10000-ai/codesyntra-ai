import { Job } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import { logger } from '../logger';
import { fetchRepoMetadata, fetchRepoContent, fetchContributorCount } from '../github/github.client';
import { embeddingQueue, esIndexerQueue } from '../queues/queues';

const prisma = new PrismaClient();

export interface ScanGithubRepoJobData {
  repoFullName: string; // e.g. "owner/repo"
  priority?: number;
}

function detectTechStack(language: string | null, topics: string[], frameworks: string[]): string {
  const lang = (language ?? '').toLowerCase();
  const all = [...topics, ...frameworks].map((t) => t.toLowerCase());

  if (lang === 'rust' || all.some((t) => t.includes('rust') || t === 'actix' || t === 'axum')) return 'rust';
  if (lang === 'go' || all.some((t) => t === 'golang' || t === 'gin' || t === 'echo')) return 'go';
  if (lang === 'python' || all.some((t) => t.includes('django') || t.includes('fastapi') || t === 'flask')) return 'python';
  if (lang === 'java' || all.some((t) => t.includes('spring') || t === 'quarkus' || t === 'micronaut')) return 'java';
  if (lang === 'c#' || all.some((t) => t.includes('dotnet') || t.includes('.net') || t === 'aspnetcore')) return 'dotnet';
  if (all.some((t) => t === 'react' || t === 'nextjs' || t === 'next.js')) return 'react';
  if (all.some((t) => t === 'vue' || t === 'nuxt' || t === 'vuejs')) return 'vue';
  if (lang === 'typescript' || lang === 'javascript') return 'node';
  if (lang === 'swift' || lang === 'kotlin' || lang === 'dart') return 'mobile';
  return 'unknown';
}

function detectArchitecturePattern(topics: string[], frameworks: string[], hasCiCd: boolean): string {
  const all = [...topics, ...frameworks].map((t) => t.toLowerCase());
  if (all.some((t) => t.includes('microservice') || t === 'kubernetes' || t === 'k8s')) return 'microservices';
  if (all.some((t) => t.includes('event') || t === 'kafka' || t === 'rabbitmq'|| t === 'eventbus')) return 'event-driven';
  if (all.some((t) => t.includes('serverless') || t === 'lambda' || t === 'faas')) return 'serverless';
  if (all.some((t) => t.includes('hexagonal') || t.includes('clean-arch') || t.includes('ddd'))) return 'hexagonal';
  if (hasCiCd && all.some((t) => t.includes('gitops') || t === 'argocd' || t === 'flux'|| t === 'helm')) return 'gitops';
  return 'layered';
}

export async function scanGithubRepoProcessor(job: Job<ScanGithubRepoJobData>): Promise<void> {
  const { repoFullName } = job.data;
  const [owner, repo] = repoFullName.split('/');

  if (!owner || !repo) {
    throw new Error(`Invalid repo full name: ${repoFullName}`);
  }

  logger.info('Scanning repo', { repoFullName, jobId: job.id });

  const [metadata, contributorCount] = await Promise.all([
    fetchRepoMetadata(owner, repo),
    fetchContributorCount(owner, repo),
  ]);

  const content = await fetchRepoContent(owner, repo, metadata.default_branch);

  const frameworks = content.packageJson
    ? Object.keys((content.packageJson['dependencies'] as Record<string, string>) ?? {})
        .slice(0, 20)
    : [];

  const techStack = detectTechStack(metadata.language, metadata.topics, frameworks);
  const architecturePattern = detectArchitecturePattern(metadata.topics, frameworks, content.hasCiCd);

  const lastCommitAt = metadata.pushed_at ? new Date(metadata.pushed_at) : null;

  const repository = await prisma.repository.upsert({
    where: { githubId: metadata.id },
    create: {
      githubId: metadata.id,
      fullName: metadata.full_name,
      name: metadata.name,
      description: metadata.description,
      url: metadata.html_url,
      stars: metadata.stargazers_count,
      forks: metadata.forks_count,
      language: metadata.language,
      topics: metadata.topics,
      frameworks,
      dependencies: frameworks,
      license: metadata.license?.spdx_id ?? null,
      contributorCount,
      lastCommitAt,
      hasDockerfile: content.hasDockerfile,
      hasCiCd: content.hasCiCd,
      techStack,
      architecturePattern,
      isIndexed: false,
    },
    update: {
      name: metadata.name,
      description: metadata.description,
      stars: metadata.stargazers_count,
      forks: metadata.forks_count,
      language: metadata.language,
      topics: metadata.topics,
      frameworks,
      dependencies: frameworks,
      license: metadata.license?.spdx_id ?? null,
      contributorCount,
      lastCommitAt,
      hasDockerfile: content.hasDockerfile,
      hasCiCd: content.hasCiCd,
      techStack,
      architecturePattern,
    },
  });

  // upsert RepositoryMetadata
  await prisma.repositoryMetadata.upsert({
    where: { repositoryId: repository.id },
    create: {
      repositoryId: repository.id,
      packageJson: content.packageJson ?? undefined,
      requirementsTxt: content.requirementsTxt,
      rawDependencies: frameworks,
      detectedFrameworks: frameworks,
    },
    update: {
      packageJson: content.packageJson ?? undefined,
      requirementsTxt: content.requirementsTxt,
      rawDependencies: frameworks,
      detectedFrameworks: frameworks,
      scannedAt: new Date(),
    },
  });

  // queue downstream jobs
  await Promise.all([
    embeddingQueue.add('generate-embedding', { repositoryId: repository.id, repoFullName }, { jobId: `embed-${repository.id}` }),
    esIndexerQueue.add('index-repo', { repositoryId: repository.id }, { jobId: `idx-${repository.id}` }),
  ]);

  logger.info('Repo scan complete', { repoFullName, repositoryId: repository.id, techStack, architecturePattern });
}
