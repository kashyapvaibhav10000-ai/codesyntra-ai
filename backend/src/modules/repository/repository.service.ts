import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { parseGithubUrl, calcSkip, buildMeta, QUEUE_NAMES, WORKER } from '@codesyntra/shared';
import type { Repository, ScanRepositoryJob, ApiResponse, ApiMeta } from '@codesyntra/shared';
import type { ListRepositoriesDto, ScanRepositoryDto } from './dto/scan-repository.dto';

@Injectable()
export class RepositoryService {
  private readonly logger = new Logger(RepositoryService.name);

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue(QUEUE_NAMES.GITHUB_SCANNER) private readonly scanQueue: Queue,
  ) {}

  public async list(dto: ListRepositoriesDto): Promise<{ data: Repository[]; meta: ApiMeta }> {
    const page = dto.page ?? 1;
    const limit = Math.min(dto.limit ?? 20, 100);
    const skip = calcSkip(page, limit);

    const where = {
      ...(dto.stack ? { techStack: dto.stack } : {}),
      ...(dto.language ? { language: dto.language } : {}),
      ...(dto.q
        ? {
            OR: [
              { name: { contains: dto.q, mode: 'insensitive' as const } },
              { description: { contains: dto.q, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [repos, total] = await Promise.all([
      this.prisma.repository.findMany({
        where,
        skip,
        take: limit,
        orderBy: { stars: 'desc' },
      }),
      this.prisma.repository.count({ where }),
    ]);

    return { data: repos as unknown as Repository[], meta: buildMeta(total, page, limit) };
  }

  public async findById(id: string): Promise<Repository> {
    const repo = await this.prisma.repository.findUnique({ where: { id } });
    if (!repo) throw new NotFoundException(`Repository ${id} not found`);
    return repo as unknown as Repository;
  }

  public async scan(dto: ScanRepositoryDto): Promise<{ jobId: string; message: string }> {
    const parsed = parseGithubUrl(dto.url);
    if (!parsed) throw new Error('Invalid GitHub URL');

    const job = await this.scanQueue.add(
      'scan-repo',
      { owner: parsed.owner, repo: parsed.repo } satisfies ScanRepositoryJob,
      {
        attempts: WORKER.MAX_RETRIES,
        backoff: { type: 'exponential', delay: WORKER.BACKOFF_DELAY_MS },
        removeOnComplete: 100,
        removeOnFail: 50,
      },
    );

    this.logger.log(`Queued scan job ${job.id} for ${parsed.owner}/${parsed.repo}`);
    return { jobId: String(job.id), message: 'Scan queued' };
  }
}
