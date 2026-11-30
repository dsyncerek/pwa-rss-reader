import { describe, expect, it } from 'vitest';
import { PageDto } from './page.dto';

describe('PageDto', () => {
  it.each([
    [0, 0],
    [1, 1],
    [20, 1],
    [21, 2],
  ])('%i items with page size 20 make %i pages', (total, pages) => {
    expect(new PageDto([], total, 1, 20).pageCount).toBe(pages);
  });
});
