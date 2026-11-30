import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export function getErrorMessage(error: FetchBaseQueryError | SerializedError | undefined): string | undefined {
  if (!error) {
    return undefined;
  }

  if (!('status' in error)) {
    return error.message ?? 'Something went wrong.';
  }

  if (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR') {
    return 'Looks like you are offline.';
  }

  const message = (error.data as { message?: string | string[] } | undefined)?.message;
  return (Array.isArray(message) ? message.join(' ') : message) || 'Something went wrong.';
}
