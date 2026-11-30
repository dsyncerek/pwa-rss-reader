import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ArticleService } from '../article/article.service';
import { CategoryService } from '../category/category.service';
import type { Feed } from '../feed/feed.mapper';
import { FeedService } from '../feed/feed.service';
import { Blog } from './blog.entity';
import { BlogService } from './blog.service';

const feed: Feed = {
  title: 'Example',
  link: 'https://example.com',
  icon: null,
  items: [{ title: 'Post', link: 'https://example.com/post', date: new Date(), content: '' }],
};

describe('BlogService', () => {
  let service: BlogService;
  const blogRepository = {
    existsBy: vi.fn(),
    create: vi.fn((data: Partial<Blog>) => data),
    save: vi.fn(async (data: Partial<Blog>) => ({ id: 'blog-1', ...data })),
    findOneByOrFail: vi.fn(),
    find: vi.fn(),
    delete: vi.fn(),
  };
  const feedService = { fetchFeed: vi.fn(async () => feed) };
  const articleService = { insertFeedItems: vi.fn() };
  const categoryService = { findOne: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        BlogService,
        { provide: getRepositoryToken(Blog), useValue: blogRepository },
        { provide: FeedService, useValue: feedService },
        { provide: ArticleService, useValue: articleService },
        { provide: CategoryService, useValue: categoryService },
      ],
    }).compile();

    service = moduleRef.get(BlogService);
  });

  describe('create', () => {
    it('creates a blog from the feed and imports its articles', async () => {
      blogRepository.existsBy.mockResolvedValue(false);

      const blog = await service.create({ rss: 'https://example.com/feed', categoryId: 'cat-1' });

      expect(blog).toMatchObject({
        id: 'blog-1',
        name: 'Example',
        rss: 'https://example.com/feed',
        categoryId: 'cat-1',
      });
      expect(articleService.insertFeedItems).toHaveBeenCalledWith('blog-1', feed.items);
    });

    it('rejects a feed that was already added without fetching it', async () => {
      blogRepository.existsBy.mockResolvedValue(true);

      await expect(service.create({ rss: 'https://example.com/feed', categoryId: 'cat-1' })).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(feedService.fetchFeed).not.toHaveBeenCalled();
    });
  });

  it('refreshAll keeps going when a single feed fails', async () => {
    const blogs = [
      { id: 'a', name: 'A', rss: 'https://a' },
      { id: 'b', name: 'B', rss: 'https://b' },
    ];
    blogRepository.find.mockResolvedValue(blogs);
    blogRepository.findOneByOrFail.mockImplementation(async ({ id }: { id: string }) => blogs.find(b => b.id === id));
    feedService.fetchFeed.mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce(feed);

    await expect(service.refreshAll()).resolves.toBe(blogs);
    expect(articleService.insertFeedItems).toHaveBeenCalledTimes(1);
  });

  it('delete throws when nothing was removed', async () => {
    blogRepository.delete.mockResolvedValue({ affected: 0 });

    await expect(service.delete('missing')).rejects.toBeInstanceOf(NotFoundException);
  });
});
