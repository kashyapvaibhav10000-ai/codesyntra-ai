import { Worker, Job } from 'bullmq';
import { QUEUE_NAMES } from '@codesyntra/shared';
import { redisConnection } from '../redis';
import { logger } from '../logger';
import {
  processRecommendationProcessor,
  type ProcessRecommendationJobData,
} from '../processors/process-recommendation.processor';
import { jobDuration, jobFailures, jobsProcessed } from '../metrics/metrics';

export function createRecommendationWorker(): Worker {
  const worker = new Worker<ProcessRecommendationJobData>(
    QUEUE_NAMES.RECOMMENDATION,
    async (job: Job<ProcessRecommendationJobData>) => {
      const end = jobDuration.startTimer({ queue: QUEUE_NAMES.RECOMMENDATION });
      try {
        await processRecommendationProcessor(job);
        jobsProcessed.inc({ queue: QUEUE_NAMES.RECOMMENDATION, status: 'completed' });
      } catch (err) {
        jobFailures.inc({ queue: QUEUE_NAMES.RECOMMENDATION });
        // mark session as failed in DB
        if (job.data.sessionId) {
          const { PrismaClient } = await import('@prisma/client');
          const prisma = new PrismaClient();
          await prisma.recommendationHistory
            .update({ where: { id: job.data.sessionId }, data: { status: 'failed' } })
            .catch(() => null);
          await prisma.$disconnect();
        }
        throw err;
      } finally {
        end();
      }
    },
    {
      connection: redisConnection,
      concurrency: 2,
    },
  );

  worker.on('failed', (job, err) => {
    logger.warn('Recommendation job failed', {
      jobId: job?.id,
      sessionId: job?.data.sessionId,
      error: err.message,
    });
  });

  worker.on('error', (err) => {
    logger.error('Recommendation worker error', { error: err.message });
  });

  return worker;
}
