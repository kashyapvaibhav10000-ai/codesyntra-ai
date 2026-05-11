import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom, timeout } from 'rxjs';
import type { AnalyzePromptDto } from './dto/analyze-prompt.dto';

interface AiAnalyzePromptResponse {
  intent: string;
  keywords: string[];
  suggested_stacks: string[];
  embedding: number[];
}

export interface PromptAnalysisResult {
  intent: string;
  keywords: string[];
  suggestedStacks: string[];
  embedding: number[];
}

@Injectable()
export class PromptService {
  private readonly logger = new Logger(PromptService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly http: HttpService,
  ) {}

  public async analyzePrompt(dto: AnalyzePromptDto): Promise<PromptAnalysisResult> {
    const aiUrl = this.config.getOrThrow<string>('AI_ENGINE_URL');
    const apiKey = this.config.getOrThrow<string>('AI_ENGINE_API_KEY');

    try {
      const { data } = await firstValueFrom(
        this.http
          .post<AiAnalyzePromptResponse>(
            `${aiUrl}/analyze/prompt`,
            { prompt: dto.prompt },
            { headers: { 'X-API-Key': apiKey } },
          )
          .pipe(timeout(15_000))
      );
      return {
        intent: data.intent,
        keywords: data.keywords,
        suggestedStacks: data.suggested_stacks,
        embedding: data.embedding,
      };
    } catch (err: unknown) {
      this.logger.error('AI engine unreachable for prompt analysis', { error: err });
      throw new ServiceUnavailableException('AI engine unavailable');
    }
  }
}
