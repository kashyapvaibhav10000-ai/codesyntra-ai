export type WorkerJobStatus = 'waiting' | 'active' | 'completed' | 'failed' | 'delayed';

export interface WorkerJob<T = unknown> {
  id: string;
  name: string;
  data: T;
  status: WorkerJobStatus;
  attempts: number;
  maxAttempts: number;
  failedReason: string | null;
  createdAt: Date;
  processedAt: Date | null;
  finishedAt: Date | null;
}

export const QUEUE_NAMES = {
  GITHUB_SCANNER: 'github-scanner',
  EMBEDDING_GENERATOR: 'embedding-generator',
  ES_INDEXER: 'elasticsearch-indexer',
  RECOMMENDATION: 'recommendation',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];
