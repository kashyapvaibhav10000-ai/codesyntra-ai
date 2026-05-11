export const config = {
  redisUrl: process.env['REDIS_URL'] ?? 'redis://localhost:6379',
  databaseUrl: process.env['DATABASE_URL'] ?? '',
  aiEngineUrl: process.env['AI_ENGINE_URL'] ?? 'http://localhost:8000',
  aiEngineApiKey: process.env['AI_ENGINE_API_KEY'] ?? '',
  githubTokens: (process.env['GITHUB_TOKENS'] ?? '').split(',').map((t) => t.trim()).filter(Boolean),
  nodeEnv: process.env['NODE_ENV'] ?? 'development',
  workerConcurrency: parseInt(process.env['WORKER_CONCURRENCY'] ?? '5', 10),
} as const;
