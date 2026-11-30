import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { article, page } from '../../../test/fixtures';
import { mockApi, renderWithProviders } from '../../../test/renderWithProviders';
import { ArticlesPage } from './ArticlesPage';

describe('ArticlesPage', () => {
  it.each([
    ['/', undefined, ''],
    ['/category/c1', 'categoryId', 'categoryId=c1&'],
    ['/blog/b1', 'blogId', 'blogId=b1&'],
  ] as const)('on %s requests articles filtered by %s', async (route, filterBy, query) => {
    const calls = mockApi({ 'GET /api/articles': page([article('1')]) });

    renderWithProviders(<ArticlesPage filterBy={filterBy} />, {
      path: filterBy ? `/${route.split('/')[1]}/:id` : '/',
      route,
    });

    expect(await screen.findByText('Article 1')).toBeInTheDocument();
    const listCall = calls.find(call => call.url.includes('/api/articles'))!;
    expect(new URL(listCall.url).search).toBe(`?${query}page=1`);
  });
});
