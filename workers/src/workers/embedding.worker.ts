import { Worker, Job } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import axios from 'axios';
import { QUEUE_NAMES } from '@codesyntra/shared';
import { redisConnection } from '../redis';
import { config } from '../config';
import { logger } from '../logger';
import { jobDuration, jobFailures, jobsProcessed } from '../metrics/metrics';

const prisma = new PrismaClient();

interface EmbeddingJobData {
  repositoryId: string;
  repoFullName: string;
}

interface EmbedResponse {
  embedding: number[];
  model: string;
}

async function generateEmbedding(repositoryId: string, repoFullName: string): Promise<void> {
  const repo = await prisma.repository.findUnique({
    where: { id: repositoryId },
    select: { name: true, description: true, topics: true, techStack: true, architecturePattern: true, language: true },
  });

  if (!repo) throw new Error(`Repository not found: ${repositoryId}`);

  const text = [
    repo.name,
    repo.description ?? '',
    repo.techStack,
    repo.architecturePattern,
    repo.language ?? '',
    ...repo.topics,
  ].filter(Boolean).join(' ');

  const { data } = await axios.post<EmbedResponse>(
    `${config.aiEngineUrl}/embed`,
    { text, repository_id: repositoryId },
    { headers: { 'X-API-Key': config.aiEngineApiKey }, timeout: 30_000 },
  );

  const existing = await prisma.embedding.findFirst({ where: { repositoryId, modelVersion: data.model } });
  if (existing) {
    await prisma.embedding.update({ where: { id: existing.id }, data: { vector: data.embedding } });
  } else {
    await prisma.embedding.create({
      data: { repositoryId, modelVersion: data.model, vector: data.embedding, dimensions: data.embedding.length },
    });
  }

  logger.debug('Embedding generated', { repoFullName, dimensions: data.embedding.length });
}

export function createEmbeddingWorker(): Worker {
  const worker = new Worker<EmbeddingJobData>(
    QUEUE_NAMES.EMBEDDING_GENERATOR,
    async (job: Job<EmbeddingJobData>) => {
      const end = jobDuration.startTimer({ queue: QUEUE_NAMES.EMBEDDING_GENERATOR });
      try {
        await generateEmbedding(job.data.repositoryId, job.data.repoFullName);
        jobsProcessed.inc({ queue: QUEUE_NAMES.EMBEDDING_GENERATOR, status: 'completed' });
      } catch (err) {
        jobFailures.inc({ queue: QUEUE_NAMES.EMBEDDING_GENERATOR });
        throw err;
      } finally {
        end();
      }
    },
    {
      connection: redisConnection,
      concurrency: 3, // AI engine bottleneck — keep low
    },
  );

  worker.on('failed', (job, err) => {
    logger.warn('Embedding job failed', { jobId: job?.id, error: err.message });
  });

  worker.on('error', (err) => {
    logger.error('Embedding worker error', { error: err.message });
  });

  return worker;
}
