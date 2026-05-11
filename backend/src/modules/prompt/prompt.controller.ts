import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PromptService, type PromptAnalysisResult } from './prompt.service';
import { AnalyzePromptDto } from './dto/analyze-prompt.dto';

@ApiTags('prompt')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'prompt', version: '1' })
export class PromptController {
  constructor(private readonly promptService: PromptService) {}

  @Post('analyze')
  @ApiOperation({ summary: 'Analyze a natural language prompt via AI engine' })
  public async analyze(@Body() dto: AnalyzePromptDto): Promise<PromptAnalysisResult> {
    return this.promptService.analyzePrompt(dto);
  }
}
