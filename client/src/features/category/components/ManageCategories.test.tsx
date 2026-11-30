import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { selectToasts } from '../../../app/toast.slice';
import { category } from '../../../test/fixtures';
import { jsonResponse, mockApi, renderWithProviders } from '../../../test/renderWithProviders';
import { ManageCategories } from './ManageCategories';

const rowOf = (name: string) => screen.getByRole('cell', { name }).closest('tr')!;

describe('ManageCategories', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows an empty state', async () => {
    mockApi({ 'GET /api/categories': [] });

    renderWithProviders(<ManageCategories />);

    expect(await screen.findByText('No categories yet.')).toBeInTheDocument();
  });

  it('adds a category and refreshes the list', async () => {
    let categories = [category('c1', 'Tech')];
    const calls = mockApi({
      'GET /api/categories': () => categories,
      'POST /api/categories': async (request: Request) => {
        const created = { id: 'c2', ...((await request.json()) as { name: string }) };
        categories = [...categories, created];
        return created;
      },
    });
    const { store } = renderWithProviders(<ManageCategories />);

    await userEvent.click(await screen.findByRole('button', { name: 'Add category' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText('Name'), 'News');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add' }));

    expect(await screen.findByRole('cell', { name: 'News' })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await calls.find(call => call.method === 'POST')!.json()).toEqual({ name: 'News' });
    expect(selectToasts(store.getState())).toMatchObject([
      { variant: 'success', message: 'Category has been created.' },
    ]);
  });

  it('edits a category with its current name prefilled', async () => {
    const calls = mockApi({
      'GET /api/categories': [category('c1', 'Tech')],
      'PATCH /api/categories/c1': category('c1', 'Technology'),
    });
    renderWithProviders(<ManageCategories />);

    await userEvent.click(within(await waitFor(() => rowOf('Tech'))).getByRole('button', { name: 'Edit' }));
    const input = within(await screen.findByRole('dialog')).getByLabelText('Name');
    expect(input).toHaveValue('Tech');
    await userEvent.clear(input);
    await userEvent.type(input, 'Technology');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(calls.some(call => call.method === 'PATCH')).toBe(true));
    expect(await calls.find(call => call.method === 'PATCH')!.json()).toEqual({ name: 'Technology' });
  });

  it('keeps the dialog open and shows the server error', async () => {
    mockApi({
      'GET /api/categories': [category('c1', 'Tech')],
      'POST /api/categories': () => jsonResponse(409, { message: 'Resource already exists.' }),
    });
    renderWithProviders(<ManageCategories />);

    await userEvent.click(await screen.findByRole('button', { name: 'Add category' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText('Name'), 'Tech');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Resource already exists.');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('deletes a category only after confirmation', async () => {
    const calls = mockApi({ 'GET /api/categories': [category('c1', 'Tech')], 'DELETE /api/categories/c1': {} });
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    renderWithProviders(<ManageCategories />);
    const deleteButton = within(await waitFor(() => rowOf('Tech'))).getByRole('button', { name: 'Delete' });

    await userEvent.click(deleteButton);
    expect(calls.some(call => call.method === 'DELETE')).toBe(false);

    await userEvent.click(deleteButton);
    await waitFor(() => expect(calls.some(call => call.method === 'DELETE')).toBe(true));
    expect(confirm).toHaveBeenCalledWith('Delete category "Tech"?');
  });

  it('shows why a category could not be deleted', async () => {
    mockApi({
      'GET /api/categories': [category('c1', 'Tech')],
      'DELETE /api/categories/c1': () => jsonResponse(409, { message: 'Category still contains blogs.' }),
    });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { store } = renderWithProviders(<ManageCategories />);

    await userEvent.click(within(await waitFor(() => rowOf('Tech'))).getByRole('button', { name: 'Delete' }));

    await waitFor(() =>
      expect(selectToasts(store.getState())).toMatchObject([
        { variant: 'danger', message: 'Category still contains blogs.' },
      ]),
    );
  });
});
