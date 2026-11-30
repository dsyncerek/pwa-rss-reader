import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { article, blog, category, page } from '../test/fixtures';
import { mockApi, renderWithProviders } from '../test/renderWithProviders';
import { routes } from './router';

describe('router', () => {
  const api = {
    'GET /api/articles': page([article('1')]),
    'GET /api/blogs': [blog('b1', 'c1', 'Example blog')],
    'GET /api/categories': [category('c1', 'Tech')],
  };

  it('renders the layout with the article list', async () => {
    mockApi(api);

    renderWithProviders(null, { routes });

    expect(await screen.findByRole('heading', { name: 'RSS Reader' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Example blog' })).toBeInTheDocument();
    expect(await screen.findByText('Article 1')).toBeInTheDocument();
  });

  it('lazily loads the manage page', async () => {
    mockApi(api);

    renderWithProviders(null, { routes, route: '/manage' });

    expect(await screen.findByRole('heading', { name: 'Categories' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Blogs' })).toBeInTheDocument();
  });

  it('redirects unknown paths to the article list', async () => {
    mockApi(api);

    const { router } = renderWithProviders(null, { routes, route: '/nope' });

    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
  });
});
