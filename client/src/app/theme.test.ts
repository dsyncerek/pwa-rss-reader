import { describe, expect, it, vi } from 'vitest';
import { syncColorScheme } from './theme';

describe('syncColorScheme', () => {
  it('follows the system color scheme', () => {
    let listener: () => void = () => {};
    const query = {
      matches: true,
      addEventListener: vi.fn((_type: string, callback: () => void) => (listener = callback)),
    };
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => query),
    );

    syncColorScheme();
    expect(document.documentElement).toHaveAttribute('data-bs-theme', 'dark');

    query.matches = false;
    listener();
    expect(document.documentElement).toHaveAttribute('data-bs-theme', 'light');

    vi.unstubAllGlobals();
  });
});
