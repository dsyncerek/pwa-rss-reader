import { ServiceUnavailableException } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { describe, expect, it, vi } from 'vitest';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('is ok when the database answers', async () => {
    const dataSource = { query: vi.fn().mockResolvedValue([{ '?column?': 1 }]) };

    await expect(new HealthController(dataSource as unknown as DataSource).check()).resolves.toEqual({ status: 'ok' });
  });

  it('reports 503 when the database is down', async () => {
    const dataSource = { query: vi.fn().mockRejectedValue(new Error('ECONNREFUSED')) };

    await expect(new HealthController(dataSource as unknown as DataSource).check()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
