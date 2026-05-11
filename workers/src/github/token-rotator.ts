import { config } from '../config';
import { logger } from '../logger';

interface TokenStatus {
  token: string;
  resetAt: number; // epoch ms when rate limit resets
  remaining: number;
}

export class TokenRotator {
  private statuses: TokenStatus[];
  private cursor = 0;

  constructor() {
    if (config.githubTokens.length === 0) {
      logger.warn('No GITHUB_TOKENS configured — unauthenticated GitHub API (60 req/hr limit)');
    }
    this.statuses = config.githubTokens.length > 0
      ? config.githubTokens.map((token) => ({ token, resetAt: 0, remaining: 5000 }))
      : [{ token: '', resetAt: 0, remaining: 60 }];
  }

  getToken(): string {
    const now = Date.now();
    const start = this.cursor;

    for (let i = 0; i < this.statuses.length; i++) {
      const idx = (start + i) % this.statuses.length;
      const status = this.statuses[idx];
      if (status === undefined) continue;

      // Token usable if rate limit hasn't hit or reset time passed
      if (status.remaining > 0 || now >= status.resetAt) {
        this.cursor = (idx + 1) % this.statuses.length;
        return status.token;
      }
    }

    // All tokens rate-limited — find the one that resets soonest
    const soonest = this.statuses.reduce((best, s) => (s.resetAt < best.resetAt ? s : best));
    const waitMs = Math.max(0, soonest.resetAt - now);
    logger.warn('All GitHub tokens rate-limited', { waitMs, resetAt: new Date(soonest.resetAt).toISOString() });
    return soonest.token;
  }

  updateRateLimitHeaders(token: string, headers: Record<string, string | undefined>): void {
    const status = this.statuses.find((s) => s.token === token);
    if (!status) return;

    const remaining = headers['x-ratelimit-remaining'];
    const reset = headers['x-ratelimit-reset'];

    if (remaining !== undefined) status.remaining = parseInt(remaining, 10);
    if (reset !== undefined) status.resetAt = parseInt(reset, 10) * 1000;
  }

  msUntilAvailable(): number {
    const now = Date.now();
    if (this.statuses.some((s) => s.remaining > 0 || now >= s.resetAt)) return 0;
    const soonest = this.statuses.reduce((best, s) => (s.resetAt < best.resetAt ? s : best));
    return Math.max(0, soonest.resetAt - now);
  }
}

export const tokenRotator = new TokenRotator();
