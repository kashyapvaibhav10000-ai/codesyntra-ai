import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { QUEUE_NAMES } from '@codesyntra/shared';
import { WorkerController } from './worker.controller';
import { WorkerService } from './worker.service';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: QUEUE_NAMES.GITHUB_SCANNER },
      { name: QUEUE_NAMES.RECOMMENDATION },
      { name: QUEUE_NAMES.EMBEDDING_GENERATOR },
      { name: QUEUE_NAMES.ES_INDEXER },
    ),
  ],
  controllers: [WorkerController],
  providers: [WorkerService],
  exports: [WorkerService],
})
export class WorkerModule {}
