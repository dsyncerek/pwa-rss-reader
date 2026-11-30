import { describe, expect, it } from 'vitest';
import { validateEnv } from './env.validation';

describe('validateEnv', () => {
  it('applies defaults', () => {
    expect(validateEnv({ DATABASE_URL: 'postgres://db' })).toMatchObject({
      PORT: 3000,
      DATABASE_URL: 'postgres://db',
      DATABASE_SSL: false,
      DATABASE_SYNCHRONIZE: false,
      ARTICLES_PAGE_SIZE: 20,
      BLOGS_REFRESH_INTERVAL_MS: 8 * 60 * 60 * 1000,
    });
  });

  it('converts strings from the environment', () => {
    const env = validateEnv({
      DATABASE_URL: 'postgres://db',
      PORT: '8080',
      DATABASE_SSL: 'true',
      DATABASE_SYNCHRONIZE: 'false',
      BLOGS_REFRESH_INTERVAL_MS: '0',
    });

    expect(env).toMatchObject({
      PORT: 8080,
      DATABASE_SSL: true,
      DATABASE_SYNCHRONIZE: false,
      BLOGS_REFRESH_INTERVAL_MS: 0,
    });
  });

  it('rejects a missing database URL', () => {
    expect(() => validateEnv({})).toThrow(/DATABASE_URL/);
  });

  it('rejects invalid numbers', () => {
    expect(() => validateEnv({ DATABASE_URL: 'postgres://db', ARTICLES_PAGE_SIZE: '0' })).toThrow(/ARTICLES_PAGE_SIZE/);
    expect(() => validateEnv({ DATABASE_URL: 'postgres://db', PORT: 'abc' })).toThrow(/PORT/);
  });
});
