import { describe, expect, it } from 'vitest';
import { dropQueuedRequests } from './dropQueuedRequests';

type Entry = { request: Request };

function fakeQueue(urls: string[]) {
  const entries: Entry[] = urls.map(url => ({ request: new Request(url, { method: 'PATCH' }) }));

  return {
    entries,
    shiftRequest: async () => entries.shift(),
    pushRequest: async (entry: Entry) => {
      entries.push(entry);
    },
  };
}

const a = 'https://app.test/api/articles/a';
const b = 'https://app.test/api/articles/b';

describe('dropQueuedRequests', () => {
  it('removes every queued request to the url and keeps the rest in order', async () => {
    const queue = fakeQueue([a, b, a, 'https://app.test/api/articles/c']);

    await dropQueuedRequests(queue, a);

    expect(queue.entries.map(entry => entry.request.url)).toEqual([b, 'https://app.test/api/articles/c']);
  });

  it('handles an empty queue', async () => {
    const queue = fakeQueue([]);

    await dropQueuedRequests(queue, a);

    expect(queue.entries).toEqual([]);
  });
});
