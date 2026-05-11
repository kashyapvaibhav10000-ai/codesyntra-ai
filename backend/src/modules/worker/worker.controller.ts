import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { WorkerService, type QueueStats } from './worker.service';

@ApiTags('workers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'workers', version: '1' })
export class WorkerController {
  constructor(private readonly workerService: WorkerService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get queue stats for all workers' })
  public async getStats(): Promise<QueueStats[]> {
    return this.workerService.getStats();
  }

  @Post(':queueName/retry-failed')
  @ApiOperation({ summary: 'Retry failed jobs in a queue' })
  public async retryFailed(
    @Param('queueName') queueName: string,
  ): Promise<{ retried: number }> {
    return this.workerService.retryFailed(queueName);
  }
}
