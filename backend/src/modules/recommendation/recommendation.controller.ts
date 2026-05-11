import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RecommendationService, type RecommendationSession } from './recommendation.service';
import { CreateRecommendationDto } from './dto/create-recommendation.dto';
import { CurrentUser, type RequestUser } from '../../common/decorators/current-user.decorator';

@ApiTags('recommendations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'recommendations', version: '1' })
export class RecommendationController {
  constructor(private readonly recommendationService: RecommendationService) {}

  @Post()
  @ApiOperation({ summary: 'Create recommendation session' })
  public async create(
    @Body() dto: CreateRecommendationDto,
    @CurrentUser() user: RequestUser,
  ): Promise<RecommendationSession> {
    return this.recommendationService.create(dto, user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get recommendation session by ID' })
  public async getById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: RequestUser,
  ): Promise<RecommendationSession> {
    return this.recommendationService.findById(id, user.id);
  }
}
