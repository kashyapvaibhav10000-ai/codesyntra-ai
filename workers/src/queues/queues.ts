import { Queue } from 'bullmq';
import { QUEUE_NAMES, WORKER } from '@codesyntra/shared';
import { redisConnection } from '../redis';

const defaultJobOptions = {
  attempts: WORKER.MAX_RETRIES,
  backoff: {
    type: 'exponential' as const,
    delay: WORKER.BACKOFF_DELAY_MS,
  },
  removeOnComplete: { count: 1000 },
  removeOnFail: { count: 5000 },
};

export const githubScannerQueue = new Queue(QUEUE_NAMES.GITHUB_SCANNER, {
  connection: redisConnection,
  defaultJobOptions,
});

export const embeddingQueue = new Queue(QUEUE_NAMES.EMBEDDING_GENERATOR, {
  connection: redisConnection,
  defaultJobOptions,
});

export const esIndexerQueue = new Queue(QUEUE_NAMES.ES_INDEXER, {
  connection: redisConnection,
  defaultJobOptions,
});

export const recommendationQueue = new Queue(QUEUE_NAMES.RECOMMENDATION, {
  connection: redisConnection,
  defaultJobOptions,
});

export const allQueues = [githubScannerQueue, embeddingQueue, esIndexerQueue, recommendationQueue];
