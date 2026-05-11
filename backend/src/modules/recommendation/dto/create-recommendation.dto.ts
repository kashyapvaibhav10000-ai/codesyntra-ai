import { IsString, IsOptional, IsUrl, ValidateIf, IsUUID, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRecommendationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  uploadedProjectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ['https'], host_whitelist: ['github.com'] })
  repositoryUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  prompt?: string;
}
