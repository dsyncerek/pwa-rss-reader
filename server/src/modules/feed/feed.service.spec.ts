import { UnprocessableEntityException } from '@nestjs/common';
import Parser from 'rss-parser';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FeedService } from './feed.service';

describe('FeedService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('downloads and maps a feed', async () => {
    vi.spyOn(Parser.prototype, 'parseURL').mockResolvedValue({
      title: 'Example',
      link: 'https://example.com',
      items: [{ title: 'Post', link: 'https://example.com/post', isoDate: '2026-01-01T00:00:00.000Z' }],
    });

    const feed = await new FeedService().fetchFeed('https://example.com/feed');

    expect(feed.title).toBe('Example');
    expect(feed.items).toEqual([
      { title: 'Post', link: 'https://example.com/post', date: new Date('2026-01-01T00:00:00.000Z'), content: '' },
    ]);
  });

  it('reports an unreadable feed as 422', async () => {
    vi.spyOn(Parser.prototype, 'parseURL').mockRejectedValue(new Error('Non-whitespace before first tag.'));

    await expect(new FeedService().fetchFeed('https://example.com')).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
  });
});
