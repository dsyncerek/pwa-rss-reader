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
    vi.resetAllMocks();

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

  it('create fails before fetching the feed when the category does not exist', async () => {
    categoryService.findOne.mockRejectedValue(new NotFoundException());

    await expect(service.create({ rss: 'https://example.com/feed', categoryId: 'missing' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(feedService.fetchFeed).not.toHaveBeenCalled();
  });

  it('update moves a blog to another existing category', async () => {
    blogRepository.findOneByOrFail.mockResolvedValue({ id: 'blog-1', name: 'A', categoryId: 'old' });

    await expect(service.update('blog-1', { categoryId: 'new' })).resolves.toMatchObject({ categoryId: 'new' });
    expect(categoryService.findOne).toHaveBeenCalledWith('new');
  });

  describe('refresh', () => {
    it('imports new articles and updates the blog from the feed', async () => {
      blogRepository.findOneByOrFail.mockResolvedValue({
        id: 'blog-1',
        name: 'Old',
        rss: 'https://a',
        icon: 'old.png',
      });

      const blog = await service.refresh('blog-1');

      expect(articleService.insertFeedItems).toHaveBeenCalledWith('blog-1', feed.items);
      expect(blog).toMatchObject({ name: 'Example', link: 'https://example.com' });
      expect(blog.refreshedAt).toBeInstanceOf(Date);
    });

    it('keeps the current icon when the feed has none', async () => {
      blogRepository.findOneByOrFail.mockResolvedValue({
        id: 'blog-1',
        name: 'Old',
        rss: 'https://a',
        icon: 'old.png',
      });

      await expect(service.refresh('blog-1')).resolves.toMatchObject({ icon: 'old.png' });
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
