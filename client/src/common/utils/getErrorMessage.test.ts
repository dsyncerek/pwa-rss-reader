import { describe, expect, it } from 'vitest';
import { getErrorMessage } from './getErrorMessage';

describe('getErrorMessage', () => {
  it('returns nothing without an error', () => {
    expect(getErrorMessage(undefined)).toBeUndefined();
  });

  it('explains network failures as being offline', () => {
    expect(getErrorMessage({ status: 'FETCH_ERROR', error: 'TypeError' })).toBe('Looks like you are offline.');
  });

  it('uses the server message, joining validation errors', () => {
    expect(getErrorMessage({ status: 409, data: { message: 'Already exists.' } })).toBe('Already exists.');
    expect(getErrorMessage({ status: 400, data: { message: ['a is bad.', 'b is bad.'] } })).toBe('a is bad. b is bad.');
  });

  it('falls back to a generic message', () => {
    expect(getErrorMessage({ status: 500, data: undefined })).toBe('Something went wrong.');
    expect(getErrorMessage({ name: 'Error' })).toBe('Something went wrong.');
  });
});
