import type { ConfigService } from '@nestjs/config';
import { SchedulerRegistry } from '@nestjs/schedule';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EnvironmentVariables } from '../../config/env.validation';
import { BlogRefreshScheduler } from './blog-refresh.scheduler';
import type { BlogService } from './blog.service';

describe('BlogRefreshScheduler', () => {
  let registry: SchedulerRegistry;
  const blogService = { refreshAll: vi.fn() };

  const createScheduler = (interval: number) =>
    new BlogRefreshScheduler(blogService as unknown as BlogService, registry, {
      get: () => interval,
    } as unknown as ConfigService<EnvironmentVariables, true>);

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    registry = new SchedulerRegistry();
  });

  afterEach(() => {
    registry.getIntervals().forEach(name => registry.deleteInterval(name));
    vi.useRealTimers();
  });

  it('refreshes on startup and then periodically', async () => {
    blogService.refreshAll.mockResolvedValue([]);

    createScheduler(1000).onApplicationBootstrap();
    await vi.advanceTimersByTimeAsync(0);
    expect(blogService.refreshAll).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(2000);
    expect(blogService.refreshAll).toHaveBeenCalledTimes(3);
  });

  it('skips a run while the previous one is still in progress', async () => {
    blogService.refreshAll.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve([]), 2500)));

    createScheduler(1000).onApplicationBootstrap();
    await vi.advanceTimersByTimeAsync(2000);
    expect(blogService.refreshAll).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1000);
    expect(blogService.refreshAll).toHaveBeenCalledTimes(2);
  });

  it('keeps running after a failed refresh', async () => {
    blogService.refreshAll.mockRejectedValueOnce(new Error('db down')).mockResolvedValue([]);

    createScheduler(1000).onApplicationBootstrap();
    await vi.advanceTimersByTimeAsync(1000);

    expect(blogService.refreshAll).toHaveBeenCalledTimes(2);
  });

  it('does nothing when the interval is 0', async () => {
    createScheduler(0).onApplicationBootstrap();
    await vi.advanceTimersByTimeAsync(10_000);

    expect(blogService.refreshAll).not.toHaveBeenCalled();
    expect(registry.getIntervals()).toEqual([]);
  });
});
