import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { selectToasts, showError, showSuccess } from '../../app/toast.slice';
import { renderWithProviders } from '../../test/renderWithProviders';
import { Toasts } from './Toasts';

describe('Toasts', () => {
  it('shows success and error messages', () => {
    const { store } = renderWithProviders(<Toasts />);

    act(() => {
      store.dispatch(showSuccess('Saved.'));
      store.dispatch(showError('Failed.'));
    });

    expect(screen.getByText('Saved.')).toBeInTheDocument();
    expect(screen.getByText('Success')).toBeInTheDocument();
    expect(screen.getByText('Failed.')).toBeInTheDocument();
    expect(screen.getByText('Error')).toBeInTheDocument();
  });

  it('removes a toast when it is closed', async () => {
    const { store } = renderWithProviders(<Toasts />);
    act(() => {
      store.dispatch(showError('Failed.'));
    });

    await userEvent.click(screen.getByRole('button', { name: /close/i }));

    await waitFor(() => expect(selectToasts(store.getState())).toEqual([]));
  });
});
