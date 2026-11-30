import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { EntityNotFoundError, QueryFailedError } from 'typeorm';
import { describe, expect, it } from 'vitest';
import { mapException } from './all-exceptions.filter';

const queryFailed = (code: string): QueryFailedError => new QueryFailedError('SELECT 1', [], { code } as never);

describe('mapException', () => {
  it('maps EntityNotFoundError to 404', () => {
    expect(mapException(new EntityNotFoundError('Blog', {}))).toBeInstanceOf(NotFoundException);
  });

  it.each([
    ['23505', ConflictException],
    ['23503', ConflictException],
    ['22P02', BadRequestException],
  ])('maps postgres error %s', (code, expected) => {
    expect(mapException(queryFailed(code))).toBeInstanceOf(expected);
  });

  it('does not leak unknown query errors', () => {
    expect(mapException(queryFailed('XX000'))).toBeUndefined();
    expect(mapException(new Error('boom'))).toBeUndefined();
  });
});
