import { ConfigService } from '@nestjs/config';
import type { RedisOptions } from 'ioredis';

export function buildRedisOptions(config: ConfigService): RedisOptions {
  const url = config.getOrThrow<string>('REDIS_URL');
  // Support both redis:// and rediss:// (Upstash TLS)
  const parsed = new URL(url);
  return {
    host: parsed.hostname,
    port: parseInt(parsed.port || '6379', 10),
    password: parsed.password || undefined,
    tls: parsed.protocol === 'rediss:' ? {} : undefined,
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    lazyConnect: true,
    connectTimeout: 10_000,
    retryStrategy: (times: number) => Math.min(times * 100, 3000),
  };
}
