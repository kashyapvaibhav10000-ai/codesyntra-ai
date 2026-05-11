import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PromptController } from './prompt.controller';
import { PromptService } from './prompt.service';

@Module({
  imports: [HttpModule.register({ timeout: 15_000, maxRedirects: 3 })],
  controllers: [PromptController],
  providers: [PromptService],
  exports: [PromptService],
})
export class PromptModule {}
