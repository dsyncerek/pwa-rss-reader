/// <reference lib="webworker" />
import { Queue } from 'workbox-background-sync';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { clientsClaim } from 'workbox-core';
import { ExpirationPlugin } from 'workbox-expiration';
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkFirst } from 'workbox-strategies';

declare const self: ServiceWorkerGlobalScope;

const DAY_IN_SECONDS = 24 * 60 * 60;

void self.skipWaiting();
clientsClaim();

// app shell
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html'), { denylist: [/^\/api\//, /^\/openapi/] }));

// read/unread changes made offline are replayed once the server is reachable again
const articleUpdates = new Queue('article-updates', { maxRetentionTime: 7 * 24 * 60 });
let replaying = false;

/** Only the latest change of an article matters; an older queued one must not overwrite it later. */
async function dropQueuedUpdates(url: string): Promise<void> {
  const kept = [];

  for (let entry = await articleUpdates.shiftRequest(); entry; entry = await articleUpdates.shiftRequest()) {
    if (entry.request.url !== url) {
      kept.push(entry);
    }
  }

  for (const entry of kept) {
    await articleUpdates.pushRequest(entry);
  }
}

async function replayArticleUpdates(): Promise<void> {
  if (replaying) {
    return;
  }

  replaying = true;
  try {
    await articleUpdates.replayRequests();
  } catch {
    // failed requests stay queued for the next attempt
  } finally {
    replaying = false;
  }
}

registerRoute(
  ({ url }) => url.origin === self.location.origin && /^\/api\/articles\/[^/]+$/.test(url.pathname),
  async ({ request }) => {
    try {
      const response = await fetch(request.clone());
      await dropQueuedUpdates(request.url);
      return response;
    } catch {
      await dropQueuedUpdates(request.url);
      await articleUpdates.pushRequest({ request });
      return new Response(null, { status: 202 });
    }
  },
  'PATCH',
);

// API reads: fresh data when online, the last known response when offline
registerRoute(
  ({ url, request }) =>
    url.origin === self.location.origin && url.pathname.startsWith('/api/') && request.method === 'GET',
  new NetworkFirst({
    cacheName: 'api',
    networkTimeoutSeconds: 5,
    plugins: [
      new ExpirationPlugin({ maxEntries: 500, maxAgeSeconds: 30 * DAY_IN_SECONDS }),
      // the browser retries background sync only with a long backoff; a successful read proves the API is back
      {
        fetchDidSucceed: ({ response }) => {
          void replayArticleUpdates();
          return Promise.resolve(response);
        },
      },
    ],
  }),
);

// blog icons and article images from other origins
registerRoute(
  ({ url, request }) => request.destination === 'image' && url.origin !== self.location.origin,
  new CacheFirst({
    cacheName: 'images',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      // opaque responses take a lot of quota, so keep this small
      new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 30 * DAY_IN_SECONDS, purgeOnQuotaError: true }),
    ],
  }),
);
