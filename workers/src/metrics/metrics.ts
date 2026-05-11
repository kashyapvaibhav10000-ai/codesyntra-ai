import { Counter, Histogram, Registry, collectDefaultMetrics } from 'prom-client';

export const registry = new Registry();

collectDefaultMetrics({ register: registry });

export const jobsProcessed = new Counter({
  name: 'worker_jobs_processed_total',
  help: 'Total jobs processed',
  labelNames: ['queue', 'status'] as const,
  registers: [registry],
});

export const jobFailures = new Counter({
  name: 'worker_job_failures_total',
  help: 'Total job failures',
  labelNames: ['queue'] as const,
  registers: [registry],
});

export const jobDuration = new Histogram({
  name: 'worker_job_duration_seconds',
  help: 'Job processing duration in seconds',
  labelNames: ['queue'] as const,
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60],
  registers: [registry],
});
