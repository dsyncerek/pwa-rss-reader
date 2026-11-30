import type { Article } from '../features/article/Article';
import type { Blog } from '../features/blog/Blog';
import type { Category } from '../features/category/Category';
import type { Page } from '../common/models/Page';

export const category = (id: string, name = `Category ${id}`): Category => ({ id, name });

export const blog = (id: string, categoryId: string, name = `Blog ${id}`): Blog => ({
  id,
  name,
  categoryId,
  link: `https://${id}.example.com`,
  rss: `https://${id}.example.com/feed`,
  icon: null,
  refreshedAt: null,
});

export const article = (id: string, overrides: Partial<Article> = {}): Article => ({
  id,
  title: `Article ${id}`,
  date: '2026-01-01T00:00:00.000Z',
  link: `https://example.com/${id}`,
  content: `<p>Content of ${id}</p>`,
  read: false,
  blogId: 'b1',
  ...overrides,
});

export const page = <T>(items: T[], currentPage = 1, pageCount = 1): Page<T> => ({
  items,
  totalItems: items.length,
  pageCount,
  currentPage,
});
