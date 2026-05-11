import { Worker, Job } from 'bullmq';
import { QUEUE_NAMES, WORKER } from '@codesyntra/shared';
import { redisConnection } from '../redis';
import { config } from '../config';
import { logger } from '../logger';
import { scanGithubRepoProcessor, ScanGithubRepoJobData } from '../processors/scan-github-repo.processor';
import { jobDuration, jobFailures, jobsProcessed } from '../metrics/metrics';

export function createGithubScannerWorker(): Worker {
  const worker = new Worker<ScanGithubRepoJobData>(
    QUEUE_NAMES.GITHUB_SCANNER,
    async (job: Job<ScanGithubRepoJobData>) => {
      const end = jobDuration.startTimer({ queue: QUEUE_NAMES.GITHUB_SCANNER });
      try {
        await scanGithubRepoProcessor(job);
        jobsProcessed.inc({ queue: QUEUE_NAMES.GITHUB_SCANNER, status: 'completed' });
      } catch (err) {
        jobFailures.inc({ queue: QUEUE_NAMES.GITHUB_SCANNER });
        throw err;
      } finally {
        end();
      }
    },
    {
      connection: redisConnection,
      concurrency: config.workerConcurrency,
      limiter: { max: 10, duration: 1000 }, // 10 jobs/sec max
    },
  );

  worker.on('completed', (job) => {
    logger.debug('Job completed', { queue: QUEUE_NAMES.GITHUB_SCANNER, jobId: job.id });
  });

  worker.on('failed', (job, err) => {
    const attempts = job?.attemptsMade ?? 0;
    if (attempts >= WORKER.MAX_RETRIES) {
      logger.error('Job moved to DLQ', { queue: QUEUE_NAMES.GITHUB_SCANNER, jobId: job?.id, error: err.message });
    } else {
      logger.warn('Job failed, will retry', { queue: QUEUE_NAMES.GITHUB_SCANNER, jobId: job?.id, attempts, error: err.message });
    }
  });

  worker.on('error', (err) => {
    logger.error('Worker error', { queue: QUEUE_NAMES.GITHUB_SCANNER, error: err.message });
  });

  return worker;
}
