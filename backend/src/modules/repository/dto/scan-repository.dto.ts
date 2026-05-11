import { IsUrl, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ScanRepositoryDto {
  @ApiProperty({ example: 'https://github.com/nestjs/nest' })
  @IsUrl({ protocols: ['https'], host_whitelist: ['github.com'] })
  url!: string;
}

export class ListRepositoriesDto {
  @ApiPropertyOptional() @IsOptional() page?: number;
  @ApiPropertyOptional() @IsOptional() limit?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() stack?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() language?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) q?: string;
}
