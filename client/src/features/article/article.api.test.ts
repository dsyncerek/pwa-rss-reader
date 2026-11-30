import { describe, expect, it } from 'vitest';
import { createStore } from '../../app/store';
import { selectToasts } from '../../app/toast.slice';
import { article, page } from '../../test/fixtures';
import { jsonResponse, mockApi } from '../../test/renderWithProviders';
import { articleApi } from './article.api';

const readStates = (store: ReturnType<typeof createStore>) =>
  articleApi.endpoints.getArticles
    .select({})(store.getState())
    .data?.pages.flatMap(p => p.items.map(a => a.read));

describe('articleApi', () => {
  it('requests the next page until the last one', async () => {
    const calls = mockApi({
      'GET /api/articles': (request: Request) => {
        const current = Number(new URL(request.url).searchParams.get('page'));
        return page([article(String(current))], current, 2);
      },
    });
    const store = createStore();

    await store.dispatch(articleApi.endpoints.getArticles.initiate({}));
    await store.dispatch(articleApi.endpoints.getArticles.initiate({}, { direction: 'forward' }));
    const state = articleApi.endpoints.getArticles.select({})(store.getState());

    expect(state.data?.pages.map(p => p.items[0].id)).toEqual(['1', '2']);
    expect(state.hasNextPage).toBe(false);
    expect(calls.map(call => new URL(call.url).search)).toEqual(['?page=1', '?page=2']);
  });

  it('updates the read state optimistically in cached lists', async () => {
    let resolvePatch: (response: Response) => void = () => {};
    mockApi({
      'GET /api/articles': page([article('1'), article('2')]),
      'PATCH /api/articles/1': () => new Promise<Response>(resolve => (resolvePatch = resolve)),
    });
    const store = createStore();
    await store.dispatch(articleApi.endpoints.getArticles.initiate({}));

    const mutation = store.dispatch(articleApi.endpoints.setArticleRead.initiate({ id: '1', read: true }));
    await Promise.resolve();
    expect(readStates(store)).toEqual([true, false]);

    resolvePatch(jsonResponse(200, article('1', { read: true })));
    await mutation;
    expect(readStates(store)).toEqual([true, false]);
  });

  it('rolls back and shows an error when the update fails', async () => {
    mockApi({
      'GET /api/articles': page([article('1')]),
      'PATCH /api/articles/1': () => jsonResponse(404, { message: 'Resource not found.' }),
    });
    const store = createStore();
    await store.dispatch(articleApi.endpoints.getArticles.initiate({}));

    await store.dispatch(articleApi.endpoints.setArticleRead.initiate({ id: '1', read: true }));

    expect(readStates(store)).toEqual([false]);
    expect(selectToasts(store.getState())).toMatchObject([{ variant: 'danger', message: 'Resource not found.' }]);
  });

  it('accepts the empty 202 the service worker returns for queued offline updates', async () => {
    mockApi({
      'GET /api/articles': page([article('1')]),
      'PATCH /api/articles/1': () => new Response(null, { status: 202 }),
    });
    const store = createStore();
    await store.dispatch(articleApi.endpoints.getArticles.initiate({}));

    const result = await store.dispatch(articleApi.endpoints.setArticleRead.initiate({ id: '1', read: true }));

    expect(result.error).toBeUndefined();
    expect(readStates(store)).toEqual([true]);
  });
});
