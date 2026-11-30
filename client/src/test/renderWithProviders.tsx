import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { createMemoryRouter, type RouteObject, RouterProvider } from 'react-router';
import { type AppStore, createStore } from '../app/store';

type RenderOptions = {
  /** Initial URL. */
  route?: string;
  /** Route pattern the element is mounted at, so `useParams` works. */
  path?: string;
  /** Full route tree instead of a single element. */
  routes?: RouteObject[];
  /** Store to render with, e.g. one with prefetched data. */
  store?: AppStore;
};

export function renderWithProviders(
  element: ReactElement | null,
  { route = '/', path = '*', routes, store = createStore() }: RenderOptions = {},
) {
  const router = createMemoryRouter(routes ?? [{ path, element }], { initialEntries: [route] });

  return { store, router, ...render(<Provider store={store}>{<RouterProvider router={router} />}</Provider>) };
}

type Handler = (request: Request) => unknown;

/** Builds a JSON response with any status, for handlers that should fail. */
export function jsonResponse(status: number, body?: unknown): Response {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** Stubs `fetch` with JSON responses keyed by "METHOD /path"; returns the list of received requests. */
export function mockApi(routes: Record<string, Handler | object>) {
  const calls: Request[] = [];

  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init);
    const { pathname } = new URL(request.url);
    const handler = routes[`${request.method} ${pathname}`];
    calls.push(request);

    if (handler === undefined) {
      return jsonResponse(404, { message: 'Not found' });
    }

    const body = typeof handler === 'function' ? await (handler as Handler)(request.clone()) : handler;
    return body instanceof Response ? body : jsonResponse(200, body);
  };

  return calls;
}
