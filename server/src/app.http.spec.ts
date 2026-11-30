import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { EntityNotFoundError, QueryFailedError } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { AllExceptionsFilter } from './common/all-exceptions.filter';
import { ArticleController } from './modules/article/article.controller';
import { ArticleService } from './modules/article/article.service';
import { BlogController } from './modules/blog/blog.controller';
import { BlogService } from './modules/blog/blog.service';
import { CategoryController } from './modules/category/category.controller';
import { CategoryService } from './modules/category/category.service';

const id = '9e610f29-b102-4b78-8689-74696e6379ec';

/** Controllers with the app's global pipe and filter, services mocked: covers routing, validation and errors. */
describe('HTTP API', () => {
  let app: INestApplication;
  const articleService = { findPage: vi.fn(), findOne: vi.fn(), update: vi.fn() };
  const blogService = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    refresh: vi.fn(),
    refreshAll: vi.fn(),
  };
  const categoryService = { findAll: vi.fn(), findOne: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ArticleController, BlogController, CategoryController],
      providers: [
        { provide: ArticleService, useValue: articleService },
        { provide: BlogService, useValue: blogService },
        { provide: CategoryService, useValue: categoryService },
        { provide: APP_FILTER, useClass: AllExceptionsFilter },
        {
          provide: APP_PIPE,
          useValue: new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication({ logger: false });
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.resetAllMocks();
  });

  const http = () => request(app.getHttpServer() as App);

  describe('articles', () => {
    it('parses paging and filter query parameters', async () => {
      articleService.findPage.mockResolvedValue({ items: [], totalItems: 0, pageCount: 0, currentPage: 2 });

      await http().get(`/api/articles?page=2&blogId=${id}`).expect(200);

      expect(articleService.findPage).toHaveBeenCalledWith(expect.objectContaining({ page: 2, blogId: id }));
    });

    it('defaults to the first page', async () => {
      await http().get('/api/articles').expect(200);

      expect(articleService.findPage).toHaveBeenCalledWith(expect.objectContaining({ page: 1 }));
    });

    it.each(['page=0', 'page=abc', 'blogId=nope', 'unknown=1'])('rejects ?%s', async query => {
      await http().get(`/api/articles?${query}`).expect(400);
      expect(articleService.findPage).not.toHaveBeenCalled();
    });

    it('rejects ids that are not UUIDs', async () => {
      await http().get('/api/articles/123').expect(400);
    });

    it('updates only the read state', async () => {
      articleService.update.mockResolvedValue({ id, read: true });

      await http().patch(`/api/articles/${id}`).send({ read: true }).expect(200, { id, read: true });
      await http().patch(`/api/articles/${id}`).send({ read: true, title: 'hacked' }).expect(400);
      await http().patch(`/api/articles/${id}`).send({ read: 'yes' }).expect(400);
    });

    it('maps a missing article to 404', async () => {
      articleService.findOne.mockRejectedValue(new EntityNotFoundError('Article', { id }));

      const response = await http().get(`/api/articles/${id}`).expect(404);

      expect(response.body).toMatchObject({ statusCode: 404, message: 'Resource not found.' });
    });
  });

  describe('blogs', () => {
    it('creates a blog from a trimmed http(s) URL', async () => {
      blogService.create.mockResolvedValue({ id });

      await http().post('/api/blogs').send({ rss: '  https://example.com/feed  ', categoryId: id }).expect(201);

      expect(blogService.create).toHaveBeenCalledWith({ rss: 'https://example.com/feed', categoryId: id });
    });

    it.each([
      { rss: 'not a url', categoryId: id },
      { rss: 'ftp://example.com/feed', categoryId: id },
      { rss: 'https://example.com/feed' },
    ])('rejects an invalid blog %j', async body => {
      await http().post('/api/blogs').send(body).expect(400);
      expect(blogService.create).not.toHaveBeenCalled();
    });

    it('only allows changing the category', async () => {
      await http().patch(`/api/blogs/${id}`).send({ rss: 'https://other.com' }).expect(400);
    });

    it('refreshes with 200 and deletes with 204', async () => {
      await http().post(`/api/blogs/${id}/refresh`).expect(200);
      await http().post('/api/blogs/refresh').expect(200);
      await http().delete(`/api/blogs/${id}`).expect(204);
    });

    it('maps a duplicate to 409 without leaking SQL', async () => {
      blogService.create.mockRejectedValue(
        new QueryFailedError('INSERT INTO "blog" ...', [], { code: '23505', detail: 'Key (rss)=(...)' } as never),
      );

      const response = await http().post('/api/blogs').send({ rss: 'https://a.com/feed', categoryId: id }).expect(409);

      expect(JSON.stringify(response.body)).not.toMatch(/INSERT|rss\)=/);
    });

    it('hides unexpected errors behind a generic 500', async () => {
      blogService.findAll.mockRejectedValue(new Error('connection string with password'));

      const response = await http().get('/api/blogs').expect(500);

      expect(JSON.stringify(response.body)).not.toContain('password');
    });
  });

  describe('categories', () => {
    it('trims the name', async () => {
      await http().post('/api/categories').send({ name: '  Tech ' }).expect(201);

      expect(categoryService.create).toHaveBeenCalledWith({ name: 'Tech' });
    });

    it.each([{}, { name: '   ' }, { name: 'x'.repeat(101) }, { name: 5 }])('rejects %j', async body => {
      await http().post('/api/categories').send(body).expect(400);
    });

    it('deletes with 204', async () => {
      await http().delete(`/api/categories/${id}`).expect(204);
      expect(categoryService.delete).toHaveBeenCalledWith(id);
    });
  });
});
