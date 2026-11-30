import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { selectToasts } from '../../../app/toast.slice';
import { blog, category } from '../../../test/fixtures';
import { mockApi, renderWithProviders } from '../../../test/renderWithProviders';
import { ManageBlogs } from './ManageBlogs';

const rowOf = (name: string) => screen.getByRole('link', { name }).closest('tr')!;

describe('ManageBlogs', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists blogs with their categories', async () => {
    mockApi({
      'GET /api/blogs': [blog('b1', 'c1', 'GitHub Blog')],
      'GET /api/categories': [category('c1', 'Tech')],
    });

    renderWithProviders(<ManageBlogs />);

    const row = await waitFor(() => rowOf('GitHub Blog'));
    expect(within(row).getByRole('cell', { name: 'Tech' })).toBeInTheDocument();
    expect(within(row).getByRole('link')).toHaveAttribute('href', 'https://b1.example.com');
  });

  it('requires a category before a blog can be added', async () => {
    mockApi({ 'GET /api/blogs': [], 'GET /api/categories': [] });

    renderWithProviders(<ManageBlogs />);

    expect(await screen.findByText('No blogs yet.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add blog' })).toBeDisabled();
  });

  it('adds a blog by its feed URL and category', async () => {
    const calls = mockApi({
      'GET /api/blogs': [],
      'GET /api/categories': [category('c1', 'Tech')],
      'POST /api/blogs': blog('b1', 'c1'),
    });
    const { store } = renderWithProviders(<ManageBlogs />);

    await waitFor(() => expect(screen.getByRole('button', { name: 'Add blog' })).toBeEnabled());
    await userEvent.click(screen.getByRole('button', { name: 'Add blog' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText('RSS feed URL'), 'https://example.com/feed');
    await userEvent.selectOptions(within(dialog).getByLabelText('Category'), 'Tech');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await calls.find(call => call.method === 'POST')!.json()).toEqual({
      rss: 'https://example.com/feed',
      categoryId: 'c1',
    });
    expect(selectToasts(store.getState())).toMatchObject([{ variant: 'success', message: 'Blog has been added.' }]);
  });

  it('only lets an existing blog change its category', async () => {
    const calls = mockApi({
      'GET /api/blogs': [blog('b1', 'c1', 'GitHub Blog')],
      'GET /api/categories': [category('c1', 'Tech'), category('c2', 'News')],
      'PATCH /api/blogs/b1': blog('b1', 'c2'),
    });
    renderWithProviders(<ManageBlogs />);

    await userEvent.click(within(await waitFor(() => rowOf('GitHub Blog'))).getByRole('button', { name: 'Edit' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByLabelText('RSS feed URL')).toBeDisabled();
    expect(within(dialog).getByLabelText('RSS feed URL')).toHaveValue('https://b1.example.com/feed');
    await userEvent.selectOptions(within(dialog).getByLabelText('Category'), 'News');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(calls.some(call => call.method === 'PATCH')).toBe(true));
    expect(await calls.find(call => call.method === 'PATCH')!.json()).toEqual({ categoryId: 'c2' });
  });

  it('refreshes a blog on demand', async () => {
    const calls = mockApi({
      'GET /api/blogs': [blog('b1', 'c1', 'GitHub Blog')],
      'GET /api/categories': [category('c1', 'Tech')],
      'POST /api/blogs/b1/refresh': blog('b1', 'c1', 'GitHub Blog'),
    });
    const { store } = renderWithProviders(<ManageBlogs />);

    await userEvent.click(within(await waitFor(() => rowOf('GitHub Blog'))).getByRole('button', { name: 'Refresh' }));

    await waitFor(() =>
      expect(selectToasts(store.getState())).toMatchObject([{ message: '"GitHub Blog" has been refreshed.' }]),
    );
    expect(calls.some(call => call.method === 'POST' && call.url.endsWith('/refresh'))).toBe(true);
  });

  it('deletes a blog after confirmation', async () => {
    const calls = mockApi({
      'GET /api/blogs': [blog('b1', 'c1', 'GitHub Blog')],
      'GET /api/categories': [category('c1', 'Tech')],
      'DELETE /api/blogs/b1': {},
    });
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderWithProviders(<ManageBlogs />);

    await userEvent.click(within(await waitFor(() => rowOf('GitHub Blog'))).getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(calls.some(call => call.method === 'DELETE')).toBe(true));
    expect(confirm).toHaveBeenCalledWith('Delete "GitHub Blog" and all of its articles?');
  });
});
