import IORedis from 'ioredis';
import { config } from './config';
import { logger } from './logger';

function buildRedisConnection(): IORedis {
  const url = new URL(config.redisUrl);
  const isTls = url.protocol === 'rediss:';

  const connection = new IORedis({
    host: url.hostname,
    port: parseInt(url.port || '6379', 10),
    password: url.password || undefined,
    username: url.username || undefined,
    tls: isTls ? {} : undefined,
    maxRetriesPerRequest: null, // required by BullMQ
    enableReadyCheck: false,
    lazyConnect: true,
    retryStrategy: (times: number) => Math.min(times * 500, 10000),
  });

  connection.on('error', (err: Error) => logger.error('Redis error', { error: err.message }));
  connection.on('connect', () => logger.info('Redis connected'));

  return connection;
}

export const redisConnection = buildRedisConnection();
