import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockQueryBuilder, mockRepository } from '../../test/mock-repository';
import { Article } from './article.entity';
import { ArticleService } from './article.service';

describe('ArticleService', () => {
  let service: ArticleService;
  let repository: ReturnType<typeof mockRepository>;

  beforeEach(async () => {
    repository = mockRepository();

    const moduleRef = await Test.createTestingModule({
      providers: [
        ArticleService,
        { provide: getRepositoryToken(Article), useValue: repository },
        { provide: ConfigService, useValue: { get: () => 10 } },
      ],
    }).compile();

    service = moduleRef.get(ArticleService);
  });

  describe('findPage', () => {
    it('returns the requested page, newest first', async () => {
      const query = mockQueryBuilder([[{ id: 'a' }], 25]);
      repository.createQueryBuilder.mockReturnValue(query);

      const page = await service.findPage({ page: 3 });

      expect(query.orderBy).toHaveBeenCalledWith('article.date', 'DESC');
      expect(query.skip).toHaveBeenCalledWith(20);
      expect(query.take).toHaveBeenCalledWith(10);
      expect(query.andWhere).not.toHaveBeenCalled();
      expect(page).toEqual({ items: [{ id: 'a' }], totalItems: 25, pageCount: 3, currentPage: 3 });
    });

    it('filters by blog', async () => {
      const query = mockQueryBuilder([[], 0]);
      repository.createQueryBuilder.mockReturnValue(query);

      await service.findPage({ page: 1, blogId: 'blog-1' });

      expect(query.andWhere).toHaveBeenCalledWith('article.blogId = :blogId', { blogId: 'blog-1' });
      expect(query.innerJoin).not.toHaveBeenCalled();
    });

    it('filters by category through the blog', async () => {
      const query = mockQueryBuilder([[], 0]);
      repository.createQueryBuilder.mockReturnValue(query);

      await service.findPage({ page: 1, categoryId: 'cat-1' });

      expect(query.innerJoin).toHaveBeenCalledWith('article.blog', 'blog');
      expect(query.andWhere).toHaveBeenCalledWith('blog.categoryId = :categoryId', { categoryId: 'cat-1' });
    });
  });

  it('update changes the read state of an existing article', async () => {
    repository.findOneByOrFail.mockResolvedValue({ id: 'a', title: 'T', read: false });

    await expect(service.update('a', { read: true })).resolves.toEqual({ id: 'a', title: 'T', read: true });
    expect(repository.findOneByOrFail).toHaveBeenCalledWith({ id: 'a' });
  });

  describe('insertFeedItems', () => {
    it('inserts items for the blog and ignores duplicates', async () => {
      const query = mockQueryBuilder({});
      repository.createQueryBuilder.mockReturnValue(query);
      const date = new Date();

      await service.insertFeedItems('blog-1', [{ title: 'T', link: 'https://a.b/1', date, content: '' }]);

      expect(query.values).toHaveBeenCalledWith([
        { title: 'T', link: 'https://a.b/1', date, content: '', blogId: 'blog-1' },
      ]);
      expect(query.orIgnore).toHaveBeenCalled();
      expect(query.execute).toHaveBeenCalled();
    });

    it('does nothing for an empty feed', async () => {
      await service.insertFeedItems('blog-1', []);

      expect(repository.createQueryBuilder).not.toHaveBeenCalled();
    });
  });
});
