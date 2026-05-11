import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { QUEUE_NAMES, WORKER } from '@codesyntra/shared';

@Injectable()
export class IndexingService {
  private readonly logger = new Logger(IndexingService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(QUEUE_NAMES.ES_INDEXER) private readonly esQueue: Queue,
    @InjectQueue(QUEUE_NAMES.EMBEDDING_GENERATOR) private readonly embedQueue: Queue,
  ) {}

  public async queueRepoForIndexing(repositoryId: string): Promise<void> {
    await Promise.all([
      this.embedQueue.add(
        'generate-embedding',
        { repositoryId },
        { attempts: WORKER.MAX_RETRIES, backoff: { type: 'exponential', delay: 500 } }
      ),
      this.esQueue.add(
        'index-repository',
        { repositoryId },
        { attempts: WORKER.MAX_RETRIES, backoff: { type: 'exponential', delay: 500 } }
      ),
    ]);
    this.logger.log(`Queued indexing for repository ${repositoryId}`);
  }

  public async reindexAll(): Promise<{ queued: number }> {
    const repos = await this.prisma.repository.findMany({
      where: { isIndexed: false },
      select: { id: true },
      take: 500,
    });
    await Promise.all(repos.map((r) => this.queueRepoForIndexing(r.id)));
    this.logger.log(`Queued ${repos.length} repos for re-indexing`);
    return { queued: repos.length };
  }
}
