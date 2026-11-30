import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  mockAllIsIntersecting,
  setupIntersectionMocking,
  destroyIntersectionMocking,
} from 'react-intersection-observer/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from '../../../test/fixtures';
import { mockApi, renderWithProviders } from '../../../test/renderWithProviders';
import type { Article } from '../Article';
import { ArticleList } from './ArticleList';

const article = (id: string, read = false): Article => ({
  id,
  title: `Article ${id}`,
  date: '2026-01-01T00:00:00.000Z',
  link: `https://example.com/${id}`,
  content: '',
  read,
  blogId: 'b1',
});

describe('ArticleList', () => {
  it('renders articles with blog names and filters by blog', async () => {
    const calls = mockApi({
      'GET /api/articles': { items: [article('1'), article('2', true)], totalItems: 2, pageCount: 1, currentPage: 1 },
      'GET /api/blogs': [{ id: 'b1', name: 'Example blog', categoryId: 'c1', icon: null }],
      'GET /api/categories': [{ id: 'c1', name: 'Tech' }],
    });

    renderWithProviders(<ArticleList filter={{ blogId: 'b1' }} />);

    expect(await screen.findByRole('link', { name: 'Article 1' })).toBeInTheDocument();
    expect(await screen.findAllByText('Example blog')).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: /mark as read/i })).toHaveLength(1);

    const listCall = calls.find(call => call.url.includes('/api/articles'))!;
    expect(new URL(listCall.url).searchParams.toString()).toBe('blogId=b1&page=1');
  });

  it('marks an article as read optimistically', async () => {
    const calls = mockApi({
      'GET /api/articles': { items: [article('1')], totalItems: 1, pageCount: 1, currentPage: 1 },
      'PATCH /api/articles/1': { ...article('1'), read: true },
    });

    renderWithProviders(<ArticleList filter={{}} />);
    await userEvent.click(await screen.findByRole('button', { name: /mark as read/i }));

    await waitFor(() => expect(screen.queryByRole('button', { name: /mark as read/i })).not.toBeInTheDocument());
    const patch = calls.find(call => call.method === 'PATCH')!;
    expect(await patch.json()).toEqual({ read: true });
  });

  it('shows an empty state', async () => {
    mockApi({ 'GET /api/articles': { items: [], totalItems: 0, pageCount: 0, currentPage: 1 } });

    renderWithProviders(<ArticleList filter={{}} />);

    expect(await screen.findByText('No articles found.')).toBeInTheDocument();
  });

  describe('infinite scrolling', () => {
    const pagedApi = () =>
      mockApi({
        'GET /api/articles': (request: Request) => {
          const current = Number(new URL(request.url).searchParams.get('page'));
          return page([article(`p${current}`)], current, 2);
        },
      });
    const pageRequests = (calls: Request[]) => calls.filter(call => call.url.includes('/api/articles')).length;

    beforeEach(() => {
      setupIntersectionMocking(vi.fn);
    });

    afterEach(() => {
      destroyIntersectionMocking();
      vi.restoreAllMocks();
    });

    it('loads the next page when the end of the list comes into view, up to the last page', async () => {
      const calls = pagedApi();
      renderWithProviders(<ArticleList filter={{}} />);
      await screen.findByText('Article p1');

      act(() => mockAllIsIntersecting(true));

      expect(await screen.findByText('Article p2')).toBeInTheDocument();
      act(() => mockAllIsIntersecting(false));
      act(() => mockAllIsIntersecting(true));
      expect(pageRequests(calls)).toBe(2);
    });

    it('ignores a stale "in view" report when the end of the list is far below the viewport', async () => {
      const calls = pagedApi();
      renderWithProviders(<ArticleList filter={{}} />);
      await screen.findByText('Article p1');
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ top: 5000 } as DOMRect);

      act(() => mockAllIsIntersecting(true));

      await new Promise(resolve => setTimeout(resolve, 50));
      expect(pageRequests(calls)).toBe(1);
    });
  });
});
