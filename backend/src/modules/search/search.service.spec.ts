import { Test } from '@nestjs/testing';
import { SearchService } from './search.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('SearchService', () => {
  let service: SearchService;
  let prisma: jest.Mocked<PrismaService>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        SearchService,
        {
          provide: PrismaService,
          useValue: {
            repository: {
              findMany: jest.fn(),
              count: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get(SearchService);
    prisma = module.get(PrismaService) as jest.Mocked<PrismaService>;
  });

  describe('search', () => {
    it('returns repositories and total', async () => {
      const fakeRepos = [{ id: '1', name: 'test-repo', stars: 100 }];
      (prisma.repository.findMany as jest.Mock).mockResolvedValue(fakeRepos);
      (prisma.repository.count as jest.Mock).mockResolvedValue(1);

      const result = await service.search({ q: 'test', page: 1, limit: 20 });
      expect(result.repositories).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(typeof result.took).toBe('number');
    });
  });

  describe('autocomplete', () => {
    it('returns empty array for short query', async () => {
      const result = await service.autocomplete('a');
      expect(result).toEqual([]);
    });
  });
});
