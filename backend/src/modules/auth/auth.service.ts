import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import type { User, AuthTokenPayload } from '@codesyntra/shared';

interface GithubUserInput {
  githubId: string;
  username: string;
  email: string | null;
  avatarUrl: string | null;
  name: string | null;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  public async upsertGithubUser(input: GithubUserInput): Promise<User> {
    const { githubId, username, email, avatarUrl, name } = input;
    const user = await this.prisma.user.upsert({
      where: { githubId },
      create: { githubId, username, email, avatarUrl, name },
      update: { username, email, avatarUrl, name },
    });
    this.logger.log(`Auth upsert user: ${user.username}`);
    return user as unknown as User;
  }

  public signToken(userId: string, username: string): string {
    const payload: AuthTokenPayload = { sub: userId, username };
    return this.jwt.sign(payload);
  }

  public async validateToken(token: string): Promise<AuthTokenPayload> {
    return this.jwt.verifyAsync<AuthTokenPayload>(token);
  }
}
