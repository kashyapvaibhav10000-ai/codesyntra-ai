import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue, type JobCounts } from 'bullmq';
import { QUEUE_NAMES } from '@codesyntra/shared';

export interface QueueStats {
  name: string;
  counts: JobCounts;
}

@Injectable()
export class WorkerService {
  private readonly logger = new Logger(WorkerService.name);

  constructor(
    @InjectQueue(QUEUE_NAMES.GITHUB_SCANNER) private readonly scanQueue: Queue,
    @InjectQueue(QUEUE_NAMES.RECOMMENDATION) private readonly recQueue: Queue,
    @InjectQueue(QUEUE_NAMES.EMBEDDING_GENERATOR) private readonly embedQueue: Queue,
    @InjectQueue(QUEUE_NAMES.ES_INDEXER) private readonly esQueue: Queue,
  ) {}

  public async getStats(): Promise<QueueStats[]> {
    const queues = [
      { name: QUEUE_NAMES.GITHUB_SCANNER, q: this.scanQueue },
      { name: QUEUE_NAMES.RECOMMENDATION, q: this.recQueue },
      { name: QUEUE_NAMES.EMBEDDING_GENERATOR, q: this.embedQueue },
      { name: QUEUE_NAMES.ES_INDEXER, q: this.esQueue },
    ];
    return Promise.all(
      queues.map(async ({ name, q }) => ({
        name,
        counts: await q.getJobCounts(),
      }))
    );
  }

  public async retryFailed(queueName: string): Promise<{ retried: number }> {
    const queueMap: Record<string, Queue> = {
      [QUEUE_NAMES.GITHUB_SCANNER]: this.scanQueue,
      [QUEUE_NAMES.RECOMMENDATION]: this.recQueue,
      [QUEUE_NAMES.EMBEDDING_GENERATOR]: this.embedQueue,
      [QUEUE_NAMES.ES_INDEXER]: this.esQueue,
    };
    const queue = queueMap[queueName];
    if (!queue) throw new Error(`Unknown queue: ${queueName}`);

    const failed = await queue.getFailed();
    await Promise.all(failed.map((j) => j.retry()));
    this.logger.log(`Retried ${failed.length} failed jobs in ${queueName}`);
    return { retried: failed.length };
  }
}
