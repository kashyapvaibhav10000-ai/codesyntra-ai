import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';

const REPO_INDEX = 'repositories';

export interface EsSearchHit {
  id: string;
  score: number;
}

@Injectable()
export class ElasticsearchService implements OnModuleInit {
  private readonly logger = new Logger(ElasticsearchService.name);
  private client: Client | null = null;
  private ready = false;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit(): Promise<void> {
    const url = this.config.get<string>('ELASTICSEARCH_URL', '');
    if (!url) {
      this.logger.warn('ELASTICSEARCH_URL not set — ES search disabled');
      return;
    }
    try {
      this.client = new Client({ node: url });
      await this.client.ping();
      await this.ensureIndex();
      this.ready = true;
      this.logger.log('Elasticsearch connected');
    } catch (err) {
      this.logger.warn('Elasticsearch unavailable — falling back to Prisma search', { err });
    }
  }

  get isReady(): boolean {
    return this.ready;
  }

  async search(
    q: string,
    filters: { stack?: string; language?: string; minStars?: number },
    size = 20,
    from = 0,
  ): Promise<{ hits: EsSearchHit[]; total: number; took: number }> {
    if (!this.client) throw new Error('Elasticsearch not available');

    const must: object[] = [
      {
        multi_match: {
          query: q,
          fields: ['name^3', 'description^2', 'topics', 'readme_summary'],
          type: 'best_fields',
          fuzziness: 'AUTO',
        },
      },
    ];

    const filter: object[] = [];
    if (filters.stack) filter.push({ term: { tech_stack: filters.stack } });
    if (filters.language) filter.push({ term: { language: filters.language.toLowerCase() } });
    if (filters.minStars) filter.push({ range: { stars: { gte: filters.minStars } } });

    const res = await this.client.search({
      index: REPO_INDEX,
      from,
      size,
      body: {
        query: { bool: { must, filter } },
        sort: [{ _score: 'desc' }, { stars: 'desc' }],
      },
    });

    const hits = (res.hits.hits as Array<{ _id: string; _score: number | null }>).map((h) => ({
      id: h._id,
      score: h._score ?? 0,
    }));
    const total = typeof res.hits.total === 'number' ? res.hits.total : (res.hits.total?.value ?? 0);

    return { hits, total, took: res.took };
  }

  async autocomplete(prefix: string, size = 8): Promise<string[]> {
    if (!this.client) return [];
    const res = await this.client.search({
      index: REPO_INDEX,
      size,
      body: {
        query: { prefix: { 'name.keyword': { value: prefix, case_insensitive: true } } },
        _source: ['name'],
      },
    });
    return (res.hits.hits as Array<{ _source: { name: string } }>).map((h) => h._source.name);
  }

  private async ensureIndex(): Promise<void> {
    if (!this.client) return;
    const exists = await this.client.indices.exists({ index: REPO_INDEX });
    if (!exists) {
      await this.client.indices.create({
        index: REPO_INDEX,
        body: {
          settings: { number_of_shards: 1, number_of_replicas: 1 },
          mappings: {
            properties: {
              full_name: { type: 'text', fields: { keyword: { type: 'keyword' } } },
              name: { type: 'text', fields: { keyword: { type: 'keyword' } } },
              description: { type: 'text' },
              language: { type: 'keyword' },
              topics: { type: 'keyword' },
              frameworks: { type: 'keyword' },
              tech_stack: { type: 'keyword' },
              architecture_pattern: { type: 'keyword' },
              stars: { type: 'integer' },
              forks: { type: 'integer' },
              contributor_count: { type: 'integer' },
              has_dockerfile: { type: 'boolean' },
              has_ci_cd: { type: 'boolean' },
              readme_summary: { type: 'text' },
              updated_at: { type: 'date' },
            },
          },
        },
      });
      this.logger.log(`Created index: ${REPO_INDEX}`);
    }
  }
}
