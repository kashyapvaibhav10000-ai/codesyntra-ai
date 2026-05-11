import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RepositoryService } from './repository.service';
import { ScanRepositoryDto, ListRepositoriesDto } from './dto/scan-repository.dto';
import type { Repository, ApiMeta } from '@codesyntra/shared';

@ApiTags('repositories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'repositories', version: '1' })
export class RepositoryController {
  constructor(private readonly repositoryService: RepositoryService) {}

  @Get()
  @ApiOperation({ summary: 'List repositories' })
  public async list(
    @Query() dto: ListRepositoriesDto,
  ): Promise<{ data: Repository[]; meta: ApiMeta }> {
    return this.repositoryService.list(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get repository by ID' })
  public async getById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Repository> {
    return this.repositoryService.findById(id);
  }

  @Post('scan')
  @ApiOperation({ summary: 'Queue a GitHub repo for scanning' })
  public async scan(
    @Body() dto: ScanRepositoryDto,
  ): Promise<{ jobId: string; message: string }> {
    return this.repositoryService.scan(dto);
  }
}
