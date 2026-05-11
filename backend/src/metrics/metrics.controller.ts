import { Controller, Get, Header, VERSION_NEUTRAL } from '@nestjs/common';
import { register, collectDefaultMetrics, Counter, Histogram } from 'prom-client';
import { Public } from '../modules/auth/decorators/public.decorator';

collectDefaultMetrics({ prefix: 'codesyntra_backend_' });

export const httpRequestDuration = new Histogram({
  name: 'codesyntra_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2, 5],
});

export const httpRequestTotal = new Counter({
  name: 'codesyntra_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

export const recommendationJobsTotal = new Counter({
  name: 'codesyntra_recommendation_jobs_total',
  help: 'Total recommendation jobs processed',
  labelNames: ['status'],
});

@Controller({ path: 'metrics', version: VERSION_NEUTRAL })
export class MetricsController {
  @Get()
  @Public()
  @Header('Content-Type', register.contentType)
  public async metrics(): Promise<string> {
    return register.metrics();
  }
}
