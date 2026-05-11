import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ElasticsearchService } from './elasticsearch.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: ElasticsearchService,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => new ElasticsearchService(config),
    },
  ],
  exports: [ElasticsearchService],
})
export class ElasticsearchModule {}
