import http from 'http';
import { Worker } from 'bullmq';
import { logger } from './logger';
import { config } from './config';
import { redisConnection } from './redis';
import { allQueues } from './queues/queues';
import { createGithubScannerWorker } from './workers/github-scanner.worker';
import { createEmbeddingWorker } from './workers/embedding.worker';
import { createIndexerWorker } from './workers/indexer.worker';
import { createRecommendationWorker } from './workers/recommendation.worker';
import { registry } from './metrics/metrics';

async function start(): Promise<void> {
  logger.info('Workers starting', {
    redisUrl: config.redisUrl.replace(/:[^:@]+@/, ':***@'),
    concurrency: config.workerConcurrency,
    env: config.nodeEnv,
  });

  const workers: Worker[] = [
    createGithubScannerWorker(),
    createEmbeddingWorker(),
    createIndexerWorker(),
    createRecommendationWorker(),
  ];

  // Prometheus metrics endpoint
  const metricsServer = http.createServer(async (req, res) => {
    if (req.url === '/metrics' && req.method === 'GET') {
      res.setHeader('Content-Type', registry.contentType);
      res.end(await registry.metrics());
    } else {
      res.writeHead(404);
      res.end();
    }
  });
  const metricsPort = parseInt(process.env['METRICS_PORT'] ?? '3003', 10);
  metricsServer.listen(metricsPort, () => logger.info(`Metrics server listening on :${metricsPort}`));

  logger.info('All workers started', { count: workers.length });

  async function shutdown(signal: string): Promise<void> {
    logger.info('Shutting down', { signal });

    await Promise.all(workers.map((w) => w.close()));
    await Promise.all(allQueues.map((q) => q.close()));
    await redisConnection.quit();
    metricsServer.close();

    logger.info('Graceful shutdown complete');
    process.exit(0);
  }

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

start().catch((err: unknown) => {
  logger.error('Fatal startup error', { error: err instanceof Error ? err.message : String(err) });
  process.exit(1);
});
