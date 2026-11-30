import type { Queue } from 'workbox-background-sync';

type RequestQueue = Pick<Queue, 'shiftRequest' | 'pushRequest'>;

/** Removes queued requests to `url`, keeping the order of the others. */
export async function dropQueuedRequests(queue: RequestQueue, url: string): Promise<void> {
  const kept = [];

  for (let entry = await queue.shiftRequest(); entry; entry = await queue.shiftRequest()) {
    if (entry.request.url !== url) {
      kept.push(entry);
    }
  }

  for (const entry of kept) {
    await queue.pushRequest(entry);
  }
}
