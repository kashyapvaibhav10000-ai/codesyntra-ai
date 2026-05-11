import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { QUEUE_NAMES } from '@codesyntra/shared';
import { IndexingService } from './indexing.service';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: QUEUE_NAMES.ES_INDEXER },
      { name: QUEUE_NAMES.EMBEDDING_GENERATOR },
    ),
  ],
  providers: [IndexingService],
  exports: [IndexingService],
})
export class IndexingModule {}
