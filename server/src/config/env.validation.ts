import { plainToInstance, Transform } from 'class-transformer';
import { IsBoolean, IsInt, IsString, Min, validateSync } from 'class-validator';

// reads the raw value, because implicit conversion would turn the string "false" into `true`
const toBoolean = ({ obj, key }: { obj: Record<string, unknown>; key: string }): unknown => {
  const raw = obj[key];
  return typeof raw === 'string' ? raw === 'true' : raw;
};

export class EnvironmentVariables {
  @IsInt()
  @Min(1)
  PORT: number = 3000;

  @IsString()
  DATABASE_URL: string;

  @Transform(toBoolean)
  @IsBoolean()
  DATABASE_SSL: boolean = false;

  @Transform(toBoolean)
  @IsBoolean()
  DATABASE_SYNCHRONIZE: boolean = false;

  @IsInt()
  @Min(1)
  ARTICLES_PAGE_SIZE: number = 20;

  @IsInt()
  @Min(0)
  BLOGS_REFRESH_INTERVAL_MS: number = 8 * 60 * 60 * 1000;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const env = plainToInstance(EnvironmentVariables, config, { enableImplicitConversion: true });
  const errors = validateSync(env, { skipMissingProperties: false });

  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration:\n${errors.map(e => e.toString()).join('\n')}`);
  }

  return env;
}
