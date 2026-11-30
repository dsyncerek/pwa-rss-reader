import {
  type ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  type HttpException,
  NotFoundException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { EntityNotFoundError, QueryFailedError } from 'typeorm';

// https://www.postgresql.org/docs/current/errcodes-appendix.html
const PG_UNIQUE_VIOLATION = '23505';
const PG_FOREIGN_KEY_VIOLATION = '23503';
const PG_INVALID_TEXT_REPRESENTATION = '22P02';

/** Translates TypeORM errors into HTTP errors; everything else is handled by Nest's default filter. */
@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  public override catch(exception: unknown, host: ArgumentsHost): void {
    super.catch(mapException(exception) ?? exception, host);
  }
}

export function mapException(exception: unknown): HttpException | undefined {
  if (exception instanceof EntityNotFoundError) {
    return new NotFoundException('Resource not found.');
  }

  if (exception instanceof QueryFailedError) {
    switch ((exception.driverError as { code?: string } | undefined)?.code) {
      case PG_UNIQUE_VIOLATION:
        return new ConflictException('Resource already exists.');
      case PG_FOREIGN_KEY_VIOLATION:
        return new ConflictException('Resource is referenced by, or references, a missing resource.');
      case PG_INVALID_TEXT_REPRESENTATION:
        return new BadRequestException('Invalid identifier.');
    }
  }

  return undefined;
}
