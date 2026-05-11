import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ElasticsearchService } from '../../elasticsearch/elasticsearch.service';
import { calcSkip } from '@codesyntra/shared';
import type { Repository } from '@codesyntra/shared';
import type { SearchDto } from './dto/search.dto';

export interface SearchResult {
  repositories: Repository[];
  total: number;
  took: number;
  source: 'elasticsearch' | 'prisma';
}

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly es: ElasticsearchService,
  ) {}

  public async search(dto: SearchDto): Promise<SearchResult> {
    if (this.es.isReady) {
      return this.searchViaEs(dto);
    }
    return this.searchViaPrisma(dto);
  }

  private async searchViaEs(dto: SearchDto): Promise<SearchResult> {
    const page = dto.page ?? 1;
    const limit = Math.min(dto.limit ?? 20, 100);
    const from = calcSkip(page, limit);

    try {
      const { hits, total, took } = await this.es.search(
        dto.q,
        { stack: dto.stack, language: dto.language, minStars: dto.minStars },
        limit,
        from,
      );

      if (hits.length === 0) {
        return { repositories: [], total: 0, took, source: 'elasticsearch' };
      }

      const ids = hits.map((h) => h.id);
      const repos = await this.prisma.repository.findMany({ where: { id: { in: ids } } });

      // preserve ES relevance ordering
      const repoMap = new Map(repos.map((r) => [r.id, r]));
      const ordered = ids.flatMap((id) => {
        const r = repoMap.get(id);
        return r ? [r] : [];
      });

      return { repositories: ordered as unknown as Repository[], total, took, source: 'elasticsearch' };
    } catch (err) {
      this.logger.warn('ES search failed, falling back to Prisma', { err });
      return this.searchViaPrisma(dto);
    }
  }

  private async searchViaPrisma(dto: SearchDto): Promise<SearchResult> {
    const start = Date.now();
    const page = dto.page ?? 1;
    const limit = Math.min(dto.limit ?? 20, 100);
    const skip = calcSkip(page, limit);

    const where = {
      ...(dto.stack ? { techStack: dto.stack } : {}),
      ...(dto.language ? { language: { equals: dto.language, mode: 'insensitive' as const } } : {}),
      ...(dto.minStars ? { stars: { gte: dto.minStars } } : {}),
      ...(dto.q
        ? {
            OR: [
              { name: { contains: dto.q, mode: 'insensitive' as const } },
              { description: { contains: dto.q, mode: 'insensitive' as const } },
              { topics: { has: dto.q.toLowerCase() } },
            ],
          }
        : {}),
    };

    const [repos, total] = await Promise.all([
      this.prisma.repository.findMany({ where, skip, take: limit, orderBy: { stars: 'desc' } }),
      this.prisma.repository.count({ where }),
    ]);

    return { repositories: repos as unknown as Repository[], total, took: Date.now() - start, source: 'prisma' };
  }

  public async autocomplete(q: string): Promise<string[]> {
    if (q.length < 2) return [];
    if (this.es.isReady) {
      try {
        return await this.es.autocomplete(q);
      } catch {
        // fall through
      }
    }
    const repos = await this.prisma.repository.findMany({
      where: { name: { startsWith: q, mode: 'insensitive' } },
      select: { name: true },
      take: 8,
      orderBy: { stars: 'desc' },
    });
    return [...new Set(repos.map((r) => r.name))];
  }
}
