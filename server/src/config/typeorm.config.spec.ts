import { describe, expect, it } from 'vitest';
import { getTypeOrmConfig } from './typeorm.config';

describe('getTypeOrmConfig', () => {
  const base = { DATABASE_URL: 'postgres://db', DATABASE_SSL: false, DATABASE_SYNCHRONIZE: false };

  it('runs migrations instead of synchronizing by default', () => {
    expect(getTypeOrmConfig(base)).toMatchObject({
      url: 'postgres://db',
      ssl: false,
      synchronize: false,
      migrationsRun: true,
    });
  });

  it('synchronizes without migrations in development mode', () => {
    expect(getTypeOrmConfig({ ...base, DATABASE_SYNCHRONIZE: true })).toMatchObject({
      synchronize: true,
      migrationsRun: false,
    });
  });

  it('enables TLS when requested', () => {
    expect(getTypeOrmConfig({ ...base, DATABASE_SSL: true })).toMatchObject({ ssl: { rejectUnauthorized: false } });
  });
});
