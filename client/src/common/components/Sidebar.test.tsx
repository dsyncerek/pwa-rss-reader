import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { blog, category } from '../../test/fixtures';
import { jsonResponse, mockApi, renderWithProviders } from '../../test/renderWithProviders';
import { Sidebar } from './Sidebar';

const setOnline = (online: boolean) => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
  act(() => {
    window.dispatchEvent(new Event(online ? 'online' : 'offline'));
  });
};

describe('Sidebar', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists categories with their blogs', async () => {
    mockApi({ 'GET /api/blogs': [blog('b1', 'c1', 'GitHub Blog')], 'GET /api/categories': [category('c1', 'Tech')] });

    renderWithProviders(<Sidebar />);

    expect(await screen.findByRole('link', { name: 'Tech' })).toHaveAttribute('href', '/category/c1');
    expect(screen.getByRole('link', { name: 'GitHub Blog' })).toHaveAttribute('href', '/blog/b1');
  });

  it('tells the user when they go offline and back online', async () => {
    mockApi({ 'GET /api/blogs': [], 'GET /api/categories': [] });
    renderWithProviders(<Sidebar />);

    setOnline(false);
    expect(await screen.findByText(/you are offline/i)).toBeInTheDocument();

    setOnline(true);
    expect(screen.queryByText(/you are offline/i)).not.toBeInTheDocument();
  });

  it('shows loading errors', async () => {
    mockApi({
      'GET /api/blogs': () => jsonResponse(500, { message: 'Internal server error' }),
      'GET /api/categories': [],
    });

    renderWithProviders(<Sidebar />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Internal server error');
  });

  it('closes the mobile menu after navigating', async () => {
    mockApi({ 'GET /api/blogs': [], 'GET /api/categories': [category('c1', 'Tech')] });
    renderWithProviders(<Sidebar />);
    const toggle = screen.getByRole('button', { name: 'Toggle navigation' });

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await userEvent.click(await screen.findByRole('link', { name: 'Tech' }));
    await waitFor(() => expect(toggle).toHaveAttribute('aria-expanded', 'false'));
  });
});
