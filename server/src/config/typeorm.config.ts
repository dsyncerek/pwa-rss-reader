import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import { Article } from '../modules/article/article.entity';
import { Blog } from '../modules/blog/blog.entity';
import { Category } from '../modules/category/category.entity';
import type { EnvironmentVariables } from './env.validation';

type DatabaseEnv = Pick<EnvironmentVariables, 'DATABASE_URL' | 'DATABASE_SSL' | 'DATABASE_SYNCHRONIZE'>;

export function getTypeOrmConfig(env: DatabaseEnv): DataSourceOptions {
  return {
    type: 'postgres',
    url: env.DATABASE_URL,
    ssl: env.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    entities: [Article, Blog, Category],
    migrations: [join(__dirname, '../migrations/*.js')],
    synchronize: env.DATABASE_SYNCHRONIZE,
    migrationsRun: !env.DATABASE_SYNCHRONIZE,
  };
}
