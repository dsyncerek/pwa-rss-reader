// Entry point for the TypeORM CLI (migrations). The app itself uses TypeOrmModule.
import { DataSource } from 'typeorm';
import { validateEnv } from './env.validation';
import { getTypeOrmConfig } from './typeorm.config';

try {
  process.loadEnvFile();
} catch {
  // no .env file - rely on the real environment
}

export default new DataSource(getTypeOrmConfig(validateEnv(process.env)));
