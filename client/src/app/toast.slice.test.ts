import { describe, expect, it } from 'vitest';
import { hideToast, showError, showSuccess, toastReducer } from './toast.slice';

describe('toast slice', () => {
  it('adds toasts with generated ids and removes them', () => {
    let state = toastReducer(undefined, showSuccess('Saved'));
    state = toastReducer(state, showError('Failed'));

    expect(state.map(({ variant, message }) => ({ variant, message }))).toEqual([
      { variant: 'success', message: 'Saved' },
      { variant: 'danger', message: 'Failed' },
    ]);
    expect(state[0].id).not.toBe(state[1].id);

    expect(toastReducer(state, hideToast(state[0].id))).toEqual([state[1]]);
  });
});
