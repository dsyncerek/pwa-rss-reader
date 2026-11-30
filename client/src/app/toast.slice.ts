import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export interface Toast {
  id: string;
  variant: 'success' | 'danger';
  message: string;
}

const toastSlice = createSlice({
  name: 'toast',
  initialState: [] as Toast[],
  reducers: {
    showToast: {
      reducer: (state, { payload }: PayloadAction<Toast>) => {
        state.push(payload);
      },
      prepare: (toast: Omit<Toast, 'id'>) => ({ payload: { ...toast, id: nanoid() } }),
    },
    hideToast: (state, { payload }: PayloadAction<string>) => state.filter(toast => toast.id !== payload),
  },
  selectors: {
    selectToasts: state => state,
  },
});

export const { showToast, hideToast } = toastSlice.actions;
export const { selectToasts } = toastSlice.selectors;
export const toastReducer = toastSlice.reducer;
export const toastSliceName = toastSlice.name;

export const showSuccess = (message: string) => showToast({ variant: 'success', message });
export const showError = (message: string) => showToast({ variant: 'danger', message });
