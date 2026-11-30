[![CI](https://github.com/dsyncerek/pwa-rss-reader/actions/workflows/ci.yml/badge.svg)](https://github.com/dsyncerek/pwa-rss-reader/actions/workflows/ci.yml)

# PWA RSS Reader

> **Created in 2019, updated in 2026 with AI.**
> I wrote the original version in 2019. In 2026 it was modernized with the help of an AI assistant
> (Claude Code): every dependency was upgraded, the build tooling was replaced, parts of the code were
> refactored and several bugs were fixed.

A Progressive Web App that organizes your RSS sources: group feeds into categories and read all of their
articles in one place, also offline.

**Live demo:** [pwa-rss-reader.dsyncerek.dev](https://pwa-rss-reader.dsyncerek.dev/) ·
**API docs:** [/openapi](https://pwa-rss-reader.dsyncerek.dev/openapi)

---

## Table of contents

- [Features](#features)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Back-end](#back-end)
  - [Data model](#data-model)
  - [REST API](#rest-api)
  - [Feed import and refresh](#feed-import-and-refresh)
  - [Error handling](#error-handling)
  - [Migrations](#migrations)
- [Front-end](#front-end)
  - [State and data fetching](#state-and-data-fetching)
  - [Routing](#routing)
  - [Offline support (service worker)](#offline-support-service-worker)
- [Testing and code quality](#testing-and-code-quality)
- [Deployment](#deployment)
- [License](#license)

## Features

- **Subscribe to RSS/Atom feeds** by URL; the blog name, link and icon are read from the feed.
- **Categories:** group blogs into categories and browse articles of one category or one blog.
- **One timeline** of all articles, newest first, loaded page by page as you scroll.
- **Read tracking:** articles get marked as read when opened, can be marked read from the list and
  marked unread again.
- **Reader view** with the article content (sanitized HTML) and a link to the original.
- **Automatic refresh** of all feeds on a configurable interval, plus manual refresh per blog.
- **Offline:** installable PWA; the app and everything you have already seen work without a network
  connection, and read/unread changes made offline are synced later.
- **Light and dark mode** following the system setting; responsive layout for phones and desktops.
- **OpenAPI documentation** of the REST API at `/openapi`.

## How it works

```mermaid
flowchart LR
  subgraph Browser
    UI[React app] -- fetch /api --> SW[Service worker<br/>Workbox]
    SW <--> Cache[(Cache Storage)]
    SW <--> Queue[(Background sync queue<br/>IndexedDB)]
  end
  SW -- HTTP --> API[NestJS API]
  API --> DB[(PostgreSQL)]
  API -- every N hours --> Feeds[RSS feeds]
```

1. The **NestJS API** keeps categories, blogs and articles in PostgreSQL. When a blog is added, and
   periodically afterwards, it downloads the feed, sanitizes the article HTML and stores new articles.
2. The **React app** reads data through the API with RTK Query. In production the API also serves the
   built app, so the two run as one process on one origin.
3. The **service worker** precaches the app shell, caches API responses for offline use and queues
   read/unread changes when the API is unreachable.

## Tech stack

| Area      | Technologies                                                                                                                                                                                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Front-end | [React 19](https://react.dev), [React Router](https://reactrouter.com), [Redux Toolkit](https://redux-toolkit.js.org) + [RTK Query](https://redux-toolkit.js.org/rtk-query/overview), [Bootstrap 5](https://getbootstrap.com) / [React Bootstrap](https://react-bootstrap.github.io), [Lucide](https://lucide.dev) icons |
| PWA       | [vite-plugin-pwa](https://vite-pwa-org.netlify.app), [Workbox](https://developer.chrome.com/docs/workbox) (precaching, runtime caching, background sync)                                                                                                                                                                 |
| Back-end  | [NestJS](https://nestjs.com) on Express, [TypeORM](https://typeorm.io), [class-validator](https://github.com/typestack/class-validator), [Swagger / OpenAPI](https://docs.nestjs.com/openapi/introduction)                                                                                                               |
| Feeds     | [rss-parser](https://github.com/rbren/rss-parser), [sanitize-html](https://github.com/apostrophecms/sanitize-html)                                                                                                                                                                                                       |
| Database  | PostgreSQL (Docker Compose for local development)                                                                                                                                                                                                                                                                        |
| Tooling   | TypeScript, [Vite](https://vite.dev), [Vitest](https://vitest.dev), [Testing Library](https://testing-library.com), ESLint, Prettier, husky + lint-staged, npm workspaces, GitHub Actions                                                                                                                                |

## Getting started

Requirements: **Node.js 24** (see `.nvmrc`) and **Docker** (or any PostgreSQL instance).

```sh
git clone https://github.com/dsyncerek/pwa-rss-reader.git
cd pwa-rss-reader
npm install
cp server/.env.example server/.env
npm run db:up       # PostgreSQL on localhost:5433
npm run start:dev   # API on http://localhost:3000, app on http://localhost:5173
```

Open http://localhost:5173, go to **Manage**, add a category and then a blog by its feed URL
(e.g. `https://github.blog/feed/`).

In development Vite proxies `/api` and `/openapi` to the API (`API_URL` overrides the target). The
service worker is only active in a production build:

```sh
npm run build
npm run start:prod  # app and API on http://localhost:3000
```

## Configuration

The server reads `server/.env` (template: `server/.env.example`). Variables are validated on startup;
the app refuses to start with an invalid configuration.

| Variable                    | Default    | Description                                                                    |
| --------------------------- | ---------- | ------------------------------------------------------------------------------ |
| `PORT`                      | `3000`     | HTTP port of the API (and of the app in production).                           |
| `DATABASE_URL`              | –          | PostgreSQL connection string. Required.                                        |
| `DATABASE_SSL`              | `false`    | Connect to the database over TLS (needed by most cloud hosts).                 |
| `DATABASE_SYNCHRONIZE`      | `false`    | Development only: sync the schema from entities instead of running migrations. |
| `ARTICLES_PAGE_SIZE`        | `20`       | Number of articles per page.                                                   |
| `BLOGS_REFRESH_INTERVAL_MS` | `28800000` | How often all feeds are refreshed (8 h). `0` disables it.                      |

`docker-compose.yml` exposes PostgreSQL on port `5433` by default (set `DB_PORT` to change it), so it
does not clash with another local PostgreSQL on `5432`.

## Scripts

Run from the repository root:

| Command                     | Description                                                        |
| --------------------------- | ------------------------------------------------------------------ |
| `npm run start:dev`         | Runs the API (watch mode) and the Vite dev server together.        |
| `npm run build`             | Builds the API (`server/dist`) and the PWA (`client/dist`).        |
| `npm run start:prod`        | Runs the built API, which also serves the built PWA.               |
| `npm test`                  | Runs the Vitest suites of both workspaces.                         |
| `npm run typecheck`         | Type-checks both workspaces.                                       |
| `npm run lint`              | Lints the whole repository with ESLint.                            |
| `npm run format`            | Formats the repository with Prettier (`format:check` checks only). |
| `npm run db:up` / `db:down` | Starts / stops the PostgreSQL container.                           |

Workspace-specific scripts are run with `-w`, e.g. `npm -w server run migration:generate` or
`npm -w client run test:watch`.

## Project structure

```
.
├── client/                      React PWA (Vite)
│   ├── index.html
│   ├── vite.config.ts           Vite, PWA manifest, dev proxy, Vitest
│   ├── public/                  icons, favicon, robots.txt
│   └── src/
│       ├── main.tsx             entry point
│       ├── app/                 store, base API, router, toasts, theme
│       ├── common/              shared components, hooks and utilities
│       ├── features/
│       │   ├── article/         article list, reader view, article API
│       │   ├── blog/            blog management, blog API
│       │   ├── category/        category management, category API
│       │   └── manage/          "Manage" page
│       ├── styles/              Bootstrap theme (Sass)
│       ├── sw/                  service worker (Workbox)
│       └── test/                test setup and helpers
├── server/                      NestJS API
│   ├── nest-cli.json
│   ├── vitest.config.mts
│   └── src/
│       ├── main.ts              bootstrap: /api prefix, compression, Swagger
│       ├── app.module.ts        config, database, scheduler, static files
│       ├── common/              exception filter, pagination DTO
│       ├── config/              env validation, TypeORM and sanitizer config
│       ├── migrations/          TypeORM migrations
│       └── modules/
│           ├── article/
│           ├── blog/            incl. the periodic refresh scheduler
│           ├── category/
│           └── feed/            downloading, parsing and sanitizing feeds
├── docker-compose.yml           PostgreSQL for development
├── eslint.config.mjs            ESLint config for both workspaces
└── package.json                 npm workspaces and root scripts
```

## Back-end

### Data model

```mermaid
erDiagram
  CATEGORY ||--o{ BLOG : contains
  BLOG ||--o{ ARTICLE : publishes
  CATEGORY {
    uuid id PK
    varchar name UK
  }
  BLOG {
    uuid id PK
    varchar name
    varchar link
    varchar rss UK
    varchar icon "nullable"
    timestamptz refreshedAt "nullable"
    uuid categoryId FK
  }
  ARTICLE {
    uuid id PK
    varchar title
    timestamptz date
    varchar link
    text content
    boolean read
    uuid blogId FK
  }
```

All tables also have `createdAt` and `updatedAt`.

- A blog is unique by its feed URL (`rss`).
- An article is unique per blog by its `link` (unique index on `blogId, link`); this is how
  re-downloaded feed items are recognized.
- Deleting a blog deletes its articles (`ON DELETE CASCADE`). A category that still contains blogs cannot
  be deleted (`ON DELETE RESTRICT`, reported as `409 Conflict`).

### REST API

All endpoints are under `/api`. The interactive OpenAPI documentation is at `/openapi` and the raw spec
at `/openapi-json`.

| Method   | Path                 | Description                                                                                     |
| -------- | -------------------- | ----------------------------------------------------------------------------------------------- |
| `GET`    | `/articles`          | Page of articles, newest first. Query: `page` (default 1), `blogId`, `categoryId`.              |
| `GET`    | `/articles/:id`      | Single article.                                                                                 |
| `PATCH`  | `/articles/:id`      | Set the read state: `{ "read": true }`.                                                         |
| `GET`    | `/blogs`             | All blogs, sorted by name.                                                                      |
| `GET`    | `/blogs/:id`         | Single blog.                                                                                    |
| `POST`   | `/blogs`             | Subscribe to a feed: `{ "rss": "https://…", "categoryId": "…" }`. Imports its current articles. |
| `PATCH`  | `/blogs/:id`         | Move a blog to another category: `{ "categoryId": "…" }`.                                       |
| `DELETE` | `/blogs/:id`         | Delete a blog and its articles.                                                                 |
| `POST`   | `/blogs/:id/refresh` | Download the feed of one blog now.                                                              |
| `POST`   | `/blogs/refresh`     | Download all feeds now.                                                                         |
| `GET`    | `/categories`        | All categories, sorted by name.                                                                 |
| `GET`    | `/categories/:id`    | Single category.                                                                                |
| `POST`   | `/categories`        | Create a category: `{ "name": "Tech" }`.                                                        |
| `PATCH`  | `/categories/:id`    | Rename a category: `{ "name": "…" }`.                                                           |
| `DELETE` | `/categories/:id`    | Delete an empty category.                                                                       |

A page of articles looks like this:

```json
{
  "items": [
    {
      "id": "…",
      "title": "…",
      "date": "2026-11-25T16:00:00.000Z",
      "link": "…",
      "content": "<p>…</p>",
      "read": false,
      "blogId": "…"
    }
  ],
  "totalItems": 119,
  "pageCount": 6,
  "currentPage": 1
}
```

Request validation (global `ValidationPipe`): IDs in paths must be UUIDs, bodies may contain only the
documented properties, and feed URLs must be `http(s)` URLs.

### Feed import and refresh

`FeedService` downloads a feed with `rss-parser` (10 s timeout) and maps it with the pure function
`mapFeed`:

- the blog name and link fall back to the feed's origin when missing;
- items without a link are skipped, because they can be neither opened nor de-duplicated;
- dates come from `isoDate`/`pubDate`, falling back to the import time when missing or invalid;
- the content (`content:encoded` if present) is sanitized with `sanitize-html`: only basic formatting,
  images, tables and code are kept, links open in a new tab with `rel="noopener noreferrer"`, and
  iframes are allowed only from YouTube and Vimeo.

New articles are inserted with `INSERT … ON CONFLICT DO NOTHING`, so a refresh never duplicates or
overwrites existing articles (including their read state).

`BlogRefreshScheduler` refreshes all blogs when the app starts and then every
`BLOGS_REFRESH_INTERVAL_MS`. Runs never overlap, and one failing feed does not stop the others; failures
are logged.

### Error handling

`AllExceptionsFilter` turns database errors into HTTP errors without exposing SQL details:

| Cause                               | Response                                                      |
| ----------------------------------- | ------------------------------------------------------------- |
| Entity not found                    | `404 Not Found`                                               |
| Unique constraint violation         | `409 Conflict`                                                |
| Foreign key violation               | `409 Conflict`                                                |
| Invalid input / validation error    | `400 Bad Request`                                             |
| Feed cannot be downloaded or parsed | `422 Unprocessable Entity`                                    |
| Anything else                       | `500` with a generic message (details only in the server log) |

Error bodies have the standard Nest shape: `{ "statusCode": 409, "error": "Conflict", "message": "…" }`.

### Migrations

In production the schema is managed with TypeORM migrations, which run automatically on startup. After
changing an entity:

```sh
npm -w server run migration:generate   # builds and writes src/migrations/<timestamp>-Migration.ts
```

Review the generated file and rename the class/file if you like. For quick local experiments you can set
`DATABASE_SYNCHRONIZE=true` instead (never in production).

## Front-end

### State and data fetching

The app uses Redux Toolkit with **RTK Query** for all server data; there is no hand-written loading or
pagination state.

- `app/api.ts` defines the base API (`/api/`, tags `Article`, `Blog`, `Category`, refetch on reconnect);
  each feature adds its endpoints with `injectEndpoints`.
- **Articles** use an _infinite query_ (`getArticles`) keyed by the filter (`{}`, `{ blogId }` or
  `{ categoryId }`). `ArticleList` loads the next page when a sentinel element at the end of the list
  comes within 400 px of the viewport.
- **Read state** (`setArticleRead`) is updated optimistically in every cached list and in the article
  itself, and rolled back with an error toast if the request fails.
- Adding, moving, refreshing or deleting a blog invalidates the article lists.
- The reader view takes the article from an already loaded list when possible (`selectCachedArticle`),
  so opening an article needs no extra request.
- Blog and category names on article cards are looked up client-side (`useBlogDirectory`).
- The only plain Redux slice is `toast` (success and error notifications).

### Routing

| Path            | Page                                      |
| --------------- | ----------------------------------------- |
| `/`             | All articles                              |
| `/category/:id` | Articles of a category                    |
| `/blog/:id`     | Articles of a blog                        |
| `/article/:id`  | Reader view (marks the article read)      |
| `/manage`       | Manage categories and blogs (lazy-loaded) |
| anything else   | Redirects to `/`                          |

### Offline support (service worker)

The service worker (`client/src/sw/sw.ts`) is built by vite-plugin-pwa in `injectManifest` mode and
updates itself automatically when a new version is deployed.

| Requests                                | Strategy                                                                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| App shell (JS, CSS, HTML, icons, fonts) | Precached at install; navigations fall back to `index.html`.                                                              |
| `GET /api/*`                            | **Network first** (5 s timeout), falling back to the last cached response. Up to 500 entries, 30 days.                    |
| `PATCH /api/articles/:id`               | Sent directly; if the network fails, the request is **queued** (Workbox background sync) and the app gets `202 Accepted`. |
| Images from other origins               | **Cache first**, up to 100 entries, 30 days.                                                                              |

Queued read/unread changes are sent again when the browser fires a `sync` event and also as soon as any
API request succeeds again. Only the latest change of each article is kept in the queue, so an older
change can never overwrite a newer one. Queued requests expire after 7 days.

## Testing and code quality

Unit tests run with [Vitest](https://vitest.dev) in both workspaces (`npm test`; `npm -w server run test:cov`
and `npm -w client run test:cov` add a coverage report).

**Server** (`server/src/**/*.spec.ts`, SWC provides the decorator metadata Nest's DI needs):

- services (`ArticleService`, `BlogService`, `CategoryService`, `FeedService`) with mocked repositories via
  Nest's `TestingModule` – paging and filtering, de-duplicated imports, refresh, delete rules;
- feed mapping and HTML sanitizing, environment validation, TypeORM options, the refresh scheduler
  (fake timers: no overlapping runs, recovery after failures) and the health check;
- an HTTP-level suite (`app.http.spec.ts`) that runs the controllers with the app's real validation pipe and
  exception filter through supertest: query and body validation, status codes, no leaked SQL or secrets.

**Client** (`client/src/**/*.test.{ts,tsx}`, jsdom + [Testing Library](https://testing-library.com)):

- components rendered with a real store and router while `fetch` is stubbed per test
  (`src/test/renderWithProviders.tsx`, fixtures in `src/test/fixtures.ts`);
- article list with infinite scrolling, reader view, management pages (dialogs, confirmations, errors),
  sidebar (offline state, mobile menu), toasts, routing and color scheme;
- RTK Query behaviour: paging, optimistic read state with rollback, the `202` answer of queued offline updates;
- the service worker's queue de-duplication (`src/sw/dropQueuedRequests.ts`).

- **ESLint** (type-aware `typescript-eslint`, React Hooks rules) and **Prettier** for the whole repo.
- **Pre-commit hook:** husky runs lint-staged (ESLint + Prettier on staged files).
- **CI** (`.github/workflows/ci.yml`): format check, lint, type-check, tests and build on Node 24 for
  every push to `master` and every pull request. Dependabot only opens security updates (routine version
  updates are turned off, as the project is no longer developed).

## Deployment

The app is a single Node.js process: it runs pending migrations on startup, serves the API under `/api`
and the built PWA from `client/dist`. It must be served over HTTPS, otherwise browsers will not register
the service worker.

### Railway (current hosting)

The demo runs on [Railway](https://railway.com) in the project `pwa-rss-reader`, with two services:

- **Postgres:** Railway's PostgreSQL template with a persistent volume.
- **app:** built from this repository (`master` branch); every push to `master` deploys automatically.

The app is served at [pwa-rss-reader.dsyncerek.dev](https://pwa-rss-reader.dsyncerek.dev/), a custom domain
pointing at the Railway service through Cloudflare (proxied CNAME).

App service settings:

| Setting        | Value                                   |
| -------------- | --------------------------------------- |
| Build command  | `npm run build`                         |
| Start command  | `npm run start:prod`                    |
| Healthcheck    | `/api/health` (checks the database too) |
| Restart policy | on failure, max 5 retries               |

App service variables:

| Variable                    | Value                                                      |
| --------------------------- | ---------------------------------------------------------- |
| `DATABASE_URL`              | `${{Postgres.DATABASE_URL}}`                               |
| `DATABASE_SSL`              | `false` (private network)                                  |
| `NODE_ENV`                  | `production`                                               |
| `NPM_CONFIG_INCLUDE`        | `dev` (the build needs devDependencies despite `NODE_ENV`) |
| `ARTICLES_PAGE_SIZE`        | `20`                                                       |
| `BLOGS_REFRESH_INTERVAL_MS` | `28800000`                                                 |

`PORT` is provided by Railway. Railpack detects Node.js 24 from `.nvmrc`.

### Other platforms

1. Provision PostgreSQL and set `DATABASE_URL` (and `DATABASE_SSL=true` if the host requires TLS).
2. `npm ci && npm run build`
3. `npm run start:prod`

## License

[MIT](LICENSE) © 2019 Dariusz Syncerek
