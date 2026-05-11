import { plainToInstance } from 'class-transformer';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsUrl,
  MinLength,
  validateSync,
  Min,
  Max,
} from 'class-validator';

class EnvironmentVariables {
  @IsUrl({ require_tld: false })
  DATABASE_URL!: string;

  @IsUrl({ require_tld: false })
  REDIS_URL!: string;

  @IsString()
  @MinLength(32)
  JWT_SECRET!: string;

  @IsString()
  JWT_EXPIRY: string = '7d';

  @IsString()
  GITHUB_CLIENT_ID!: string;

  @IsString()
  GITHUB_CLIENT_SECRET!: string;

  @IsString()
  @IsUrl({ require_tld: false })
  GITHUB_CALLBACK_URL!: string;

  @IsUrl({ require_tld: false })
  AI_ENGINE_URL: string = 'http://localhost:8000';

  @IsString()
  AI_ENGINE_API_KEY!: string;

  @IsNumber()
  @Min(1)
  @Max(65535)
  BACKEND_PORT: number = 3001;

  @IsString()
  @IsOptional()
  CORS_ORIGIN: string = 'http://localhost:3000';

  @IsString()
  NODE_ENV: string = 'development';

  @IsString()
  @IsOptional()
  ELASTICSEARCH_URL: string = 'http://localhost:9200';

  @IsString()
  @IsOptional()
  UPLOAD_TEMP_DIR: string = '/tmp/codesyntra-uploads';

  @IsString()
  @IsOptional()
  GITHUB_TOKENS: string = '';
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) {
    throw new Error(`Environment validation failed: ${errors.toString()}`);
  }
  return validated;
}
