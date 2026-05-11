import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Public } from '../auth/decorators/public.decorator';
import { SearchService, type SearchResult } from './search.service';
import { SearchDto, AutocompleteDto } from './dto/search.dto';

@ApiTags('search')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'search', version: '1' })
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOperation({ summary: 'Search repositories' })
  public async search(@Query() dto: SearchDto): Promise<SearchResult> {
    return this.searchService.search(dto);
  }

  @Get('autocomplete')
  @Public()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({ summary: 'Autocomplete repository names' })
  public async autocomplete(@Query() dto: AutocompleteDto): Promise<string[]> {
    return this.searchService.autocomplete(dto.q);
  }
}
