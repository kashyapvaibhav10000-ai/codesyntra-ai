import { IsString, IsOptional, IsNumber, Min, Max, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class SearchDto {
  @ApiProperty()
  @IsString()
  @MaxLength(200)
  q!: string;

  @ApiPropertyOptional() @IsOptional() @IsString() stack?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() language?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }: { value: string }) => parseInt(value, 10))
  @IsNumber()
  @Min(0)
  minStars?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }: { value: string }) => parseInt(value, 10))
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }: { value: string }) => parseInt(value, 10))
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class AutocompleteDto {
  @ApiProperty()
  @IsString()
  @MaxLength(100)
  q!: string;
}
