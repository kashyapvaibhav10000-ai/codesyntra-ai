import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { QUEUE_NAMES, WORKER, CACHE_TTL } from '@codesyntra/shared';
import type { RecommendationResult } from '@codesyntra/shared';
import type { CreateRecommendationDto } from './dto/create-recommendation.dto';
import { Redis } from 'ioredis';
import { InjectRedis } from '@nestjs-modules/ioredis';

export interface RecommendationSession {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result: RecommendationResult | null;
  createdAt: string;
}

@Injectable()
export class RecommendationService {
  private readonly logger = new Logger(RecommendationService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(QUEUE_NAMES.RECOMMENDATION)
    private readonly recQueue: Queue,
    @InjectRedis() private readonly redis: Redis,
  ) {}

  public async create(
    dto: CreateRecommendationDto,
    userId: string,
  ): Promise<RecommendationSession> {
    const session = await this.prisma.recommendationHistory.create({
      data: {
        userId,
        uploadedProjectId: dto.uploadedProjectId ?? null,
        repositoryUrl: dto.repositoryUrl ?? null,
        promptText: dto.prompt ?? null,
        status: 'pending',
      },
    });

    await this.recQueue.add(
      'process-recommendation',
      { sessionId: session.id, ...dto, userId },
      {
        attempts: WORKER.MAX_RETRIES,
        backoff: { type: 'exponential', delay: WORKER.BACKOFF_DELAY_MS },
        removeOnComplete: 200,
        removeOnFail: 100,
      },
    );

    this.logger.log(`Created recommendation session ${session.id}`);
    return this.mapSession(session);
  }

  public async findById(id: string, userId: string): Promise<RecommendationSession> {
    const cacheKey = `rec:session:${id}`;
    const cached = await this.redis.get(cacheKey).catch(() => null);
    if (cached) {
      const parsed = JSON.parse(cached) as RecommendationSession;
      if (parsed.status === 'completed') return parsed;
    }

    const session = await this.prisma.recommendationHistory.findFirst({
      where: { id, userId },
    });
    if (!session) throw new NotFoundException(`Session ${id} not found`);

    const mapped = this.mapSession(session);

    if (mapped.status === 'completed') {
      await this.redis
        .set(cacheKey, JSON.stringify(mapped), 'EX', CACHE_TTL.RECOMMENDATION)
        .catch(() => null);
    }

    return mapped;
  }

  private mapSession(session: {
    id: string;
    status: string;
    result?: unknown;
    createdAt: Date;
  }): RecommendationSession {
    return {
      id: session.id,
      status: session.status as RecommendationSession['status'],
      result: (session.result as RecommendationResult | null) ?? null,
      createdAt: session.createdAt.toISOString(),
    };
  }
}
