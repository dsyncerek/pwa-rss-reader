import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { article, page } from '../../../test/fixtures';
import { jsonResponse, mockApi, renderWithProviders } from '../../../test/renderWithProviders';
import { createStore } from '../../../app/store';
import { articleApi } from '../article.api';
import { ArticlePage } from './ArticlePage';

const renderArticle = (id: string) =>
  renderWithProviders(<ArticlePage />, { path: '/article/:id', route: `/article/${id}` });

const patches = (calls: Request[]) => calls.filter(call => call.method === 'PATCH');

describe('ArticlePage', () => {
  it('loads the article, shows its sanitized content and marks it as read', async () => {
    const calls = mockApi({
      'GET /api/articles/1': article('1', { content: '<p>Hello <strong>world</strong></p>' }),
      'PATCH /api/articles/1': article('1', { read: true }),
    });

    renderArticle('1');

    expect(await screen.findByRole('heading', { name: 'Article 1' })).toBeInTheDocument();
    expect(screen.getByText('world').tagName).toBe('STRONG');
    expect(screen.getByRole('button', { name: /view original/i })).toHaveAttribute('href', 'https://example.com/1');
    await waitFor(() => expect(patches(calls)).toHaveLength(1));
    expect(await patches(calls)[0].json()).toEqual({ read: true });
    expect(await screen.findByRole('button', { name: 'Mark as unread' })).toBeInTheDocument();
  });

  it('uses an article from an already loaded list without fetching it again', async () => {
    const calls = mockApi({ 'GET /api/articles': page([article('1', { read: true })]) });
    const store = createStore();
    await store.dispatch(articleApi.endpoints.getArticles.initiate({}));

    renderWithProviders(<ArticlePage />, { path: '/article/:id', route: '/article/1', store });

    expect(await screen.findByRole('heading', { name: 'Article 1' })).toBeInTheDocument();
    expect(calls.map(call => new URL(call.url).pathname)).not.toContain('/api/articles/1');
  });

  it('does not mark an already read article again, but can mark it unread', async () => {
    const calls = mockApi({
      'GET /api/articles/1': article('1', { read: true }),
      'PATCH /api/articles/1': article('1', { read: false }),
    });

    renderArticle('1');
    await userEvent.click(await screen.findByRole('button', { name: 'Mark as unread' }));

    expect(await screen.findByRole('button', { name: 'Mark as read' })).toBeInTheDocument();
    expect(patches(calls)).toHaveLength(1);
    expect(await patches(calls)[0].json()).toEqual({ read: false });
  });

  it('shows an error for a missing article', async () => {
    mockApi({ 'GET /api/articles/x': () => jsonResponse(404, { message: 'Resource not found.' }) });

    renderArticle('x');

    expect(await screen.findByRole('alert')).toHaveTextContent('Resource not found.');
  });
});
