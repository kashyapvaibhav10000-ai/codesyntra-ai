import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: jest.Mocked<PrismaService>;
  let jwt: jest.Mocked<JwtService>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: {
            user: { upsert: jest.fn() },
          },
        },
        {
          provide: JwtService,
          useValue: { sign: jest.fn(), verifyAsync: jest.fn() },
        },
      ],
    }).compile();

    service = module.get(AuthService);
    prisma = module.get(PrismaService) as jest.Mocked<PrismaService>;
    jwt = module.get(JwtService) as jest.Mocked<JwtService>;
  });

  describe('signToken', () => {
    it('returns signed JWT', () => {
      jwt.sign.mockReturnValue('signed-token');
      const result = service.signToken('user-id', 'testuser');
      expect(result).toBe('signed-token');
      expect(jwt.sign).toHaveBeenCalledWith({ sub: 'user-id', username: 'testuser' });
    });
  });

  describe('upsertGithubUser', () => {
    it('calls prisma upsert with correct data', async () => {
      const fakeUser = { id: 'uuid', githubId: '123', username: 'test', email: null, avatarUrl: null, name: null, createdAt: new Date(), updatedAt: new Date() };
      (prisma.user.upsert as jest.Mock).mockResolvedValue(fakeUser);

      const result = await service.upsertGithubUser({
        githubId: '123', username: 'test', email: null, avatarUrl: null, name: null,
      });
      expect(result).toEqual(fakeUser);
      expect(prisma.user.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ where: { githubId: '123' } })
      );
    });
  });
});
