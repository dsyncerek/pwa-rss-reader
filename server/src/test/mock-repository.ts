import { vi } from 'vitest';

/** Chainable stand-in for TypeORM's SelectQueryBuilder / InsertQueryBuilder. */
export function mockQueryBuilder<T>(result: T) {
  const builder = {
    orderBy: vi.fn(() => builder),
    addOrderBy: vi.fn(() => builder),
    skip: vi.fn(() => builder),
    take: vi.fn(() => builder),
    andWhere: vi.fn(() => builder),
    innerJoin: vi.fn(() => builder),
    insert: vi.fn(() => builder),
    values: vi.fn(() => builder),
    orIgnore: vi.fn(() => builder),
    execute: vi.fn(async () => result),
    getManyAndCount: vi.fn(async () => result),
  };
  return builder;
}

export function mockRepository() {
  return {
    find: vi.fn(),
    findOneByOrFail: vi.fn(),
    existsBy: vi.fn(),
    create: vi.fn(<T>(data: T) => data),
    save: vi.fn(async <T>(data: T) => data),
    delete: vi.fn(),
    createQueryBuilder: vi.fn(),
  };
}
