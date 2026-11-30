import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { createStore } from '../app/store';

export function renderWithProviders(element: ReactElement, { route = '/' }: { route?: string } = {}) {
  const store = createStore();
  const router = createMemoryRouter([{ path: '*', element }], { initialEntries: [route] });

  return { store, ...render(<Provider store={store}>{<RouterProvider router={router} />}</Provider>) };
}

type Handler = (request: Request) => unknown;

/** Stubs `fetch` with JSON responses keyed by "METHOD /path". */
export function mockApi(routes: Record<string, Handler | object>) {
  const calls: Request[] = [];

  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init);
    const { pathname } = new URL(request.url);
    const handler = routes[`${request.method} ${pathname}`];
    calls.push(request);

    if (handler === undefined) {
      return new Response(JSON.stringify({ message: 'Not found' }), { status: 404 });
    }

    const body = typeof handler === 'function' ? await (handler as Handler)(request) : handler;
    return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  return calls;
}
