import { Worker, Job } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import { QUEUE_NAMES } from '@codesyntra/shared';
import { redisConnection } from '../redis';
import { config } from '../config';
import { logger } from '../logger';
import { jobDuration, jobFailures, jobsProcessed } from '../metrics/metrics';

const prisma = new PrismaClient();

interface IndexerJobData {
  repositoryId: string;
}

async function indexRepository(repositoryId: string): Promise<void> {
  const repo = await prisma.repository.findUnique({
    where: { id: repositoryId },
    include: { metadata: true },
  });

  if (!repo) throw new Error(`Repository not found: ${repositoryId}`);

  const doc = {
    id: repo.id,
    github_id: repo.githubId,
    full_name: repo.fullName,
    name: repo.name,
    description: repo.description,
    url: repo.url,
    stars: repo.stars,
    forks: repo.forks,
    language: repo.language,
    topics: repo.topics,
    frameworks: repo.frameworks,
    license: repo.license,
    contributor_count: repo.contributorCount,
    has_dockerfile: repo.hasDockerfile,
    has_ci_cd: repo.hasCiCd,
    tech_stack: repo.techStack,
    architecture_pattern: repo.architecturePattern,
    readme_summary: repo.readmeSummary,
    last_commit_at: repo.lastCommitAt,
    updated_at: repo.updatedAt,
  };

  await axios.post(
    `${config.aiEngineUrl}/index`,
    { repository: doc },
    { headers: { 'X-API-Key': config.aiEngineApiKey }, timeout: 15_000 },
  );

  await prisma.repository.update({ where: { id: repositoryId }, data: { isIndexed: true } });

  logger.debug('Repo indexed', { repositoryId, fullName: repo.fullName });
}

export function createIndexerWorker(): Worker {
  const worker = new Worker<IndexerJobData>(
    QUEUE_NAMES.ES_INDEXER,
    async (job: Job<IndexerJobData>) => {
      const end = jobDuration.startTimer({ queue: QUEUE_NAMES.ES_INDEXER });
      try {
        await indexRepository(job.data.repositoryId);
        jobsProcessed.inc({ queue: QUEUE_NAMES.ES_INDEXER, status: 'completed' });
      } catch (err) {
        jobFailures.inc({ queue: QUEUE_NAMES.ES_INDEXER });
        throw err;
      } finally {
        end();
      }
    },
    {
      connection: redisConnection,
      concurrency: 5,
    },
  );

  worker.on('failed', (job, err) => {
    logger.warn('Indexer job failed', { jobId: job?.id, error: err.message });
  });

  worker.on('error', (err) => {
    logger.error('Indexer worker error', { error: err.message });
  });

  return worker;
}
