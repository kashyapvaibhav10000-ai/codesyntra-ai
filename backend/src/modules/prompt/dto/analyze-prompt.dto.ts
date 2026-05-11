import { IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AnalyzePromptDto {
  @ApiProperty({ example: 'Need a scalable auth module with JWT and refresh tokens' })
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  prompt!: string;
}
