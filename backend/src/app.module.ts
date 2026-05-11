import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { BullModule } from '@nestjs/bull';
import { RedisModule } from '@nestjs-modules/ioredis';

import { validateEnv } from './config/env.validation';
import { buildRedisOptions } from './config/redis.config';
import { PrismaModule } from './prisma/prisma.module';
import { MetricsModule } from './metrics/metrics.module';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { RepositoryModule } from './modules/repository/repository.module';
import { UploadModule } from './modules/upload/upload.module';
import { RecommendationModule } from './modules/recommendation/recommendation.module';
import { SearchModule } from './modules/search/search.module';
import { PromptModule } from './modules/prompt/prompt.module';
import { WorkerModule } from './modules/worker/worker.module';
import { IndexingModule } from './modules/indexing/indexing.module';
import { ElasticsearchModule } from './elasticsearch/elasticsearch.module';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard';
import { RATE_LIMIT } from '@codesyntra/shared';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([
      { ttl: RATE_LIMIT.TTL_SECONDS * 1000, limit: RATE_LIMIT.MAX_REQUESTS },
    ]),
    RedisModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'single',
        options: buildRedisOptions(config),
      }),
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: buildRedisOptions(config),
        defaultJobOptions: {
          removeOnComplete: 100,
          removeOnFail: 50,
        },
      }),
    }),
    PrismaModule,
    MetricsModule,
    HealthModule,
    AuthModule,
    RepositoryModule,
    UploadModule,
    RecommendationModule,
    SearchModule,
    PromptModule,
    WorkerModule,
    IndexingModule,
    ElasticsearchModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
