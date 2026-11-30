import { describe, expect, it } from 'vitest';
import { mapFeed, type RawFeed } from './feed.mapper';

const feedUrl = 'https://blog.example.com/feed.xml';

function rawFeed(overrides: Partial<RawFeed> = {}): RawFeed {
  return { title: 'Example', link: 'https://blog.example.com', items: [], ...overrides };
}

describe('mapFeed', () => {
  it('maps feed metadata', () => {
    const feed = mapFeed(rawFeed({ image: { url: 'https://blog.example.com/icon.png' } }), feedUrl);

    expect(feed).toEqual({
      title: 'Example',
      link: 'https://blog.example.com',
      icon: 'https://blog.example.com/icon.png',
      items: [],
    });
  });

  it('falls back to the feed origin when title and link are missing', () => {
    const feed = mapFeed(rawFeed({ title: undefined, link: undefined }), feedUrl);

    expect(feed.title).toBe('https://blog.example.com');
    expect(feed.link).toBe('https://blog.example.com');
    expect(feed.icon).toBeNull();
  });

  it('skips items without a link', () => {
    const feed = mapFeed(rawFeed({ items: [{ title: 'No link' }, { title: 'Ok', link: 'https://a.b/1' }] }), feedUrl);

    expect(feed.items.map(item => item.title)).toEqual(['Ok']);
  });

  it('prefers content:encoded and sanitizes it', () => {
    const feed = mapFeed(
      rawFeed({
        items: [
          {
            link: 'https://a.b/1',
            content: 'short',
            'content:encoded': '<p onclick="x()">Hi<script>alert(1)</script> <a href="https://a.b">link</a></p>',
          },
        ],
      }),
      feedUrl,
    );

    expect(feed.items[0].content).toBe(
      '<p>Hi <a href="https://a.b" target="_blank" rel="noopener noreferrer">link</a></p>',
    );
  });

  it('allows iframes only from known video hosts', () => {
    const feed = mapFeed(
      rawFeed({
        items: [
          {
            link: 'https://a.b/1',
            content:
              '<iframe src="https://www.youtube.com/embed/x"></iframe><iframe src="https://evil.com/x"></iframe>',
          },
        ],
      }),
      feedUrl,
    );

    expect(feed.items[0].content).toContain('https://www.youtube.com/embed/x');
    expect(feed.items[0].content).not.toContain('evil.com');
  });

  it('keeps images lazy-loaded and drops unsafe URLs', () => {
    const feed = mapFeed(
      rawFeed({
        items: [
          {
            link: 'https://a.b/1',
            content: '<img src="https://a.b/x.png" alt="x" onerror="x()"><a href="javascript:alert(1)">bad</a>',
          },
        ],
      }),
      feedUrl,
    );

    expect(feed.items[0].content).toBe(
      '<img src="https://a.b/x.png" alt="x" loading="lazy" /><a target="_blank" rel="noopener noreferrer">bad</a>',
    );
  });

  it('parses dates and falls back to now for invalid ones', () => {
    const before = Date.now();
    const feed = mapFeed(
      rawFeed({
        items: [
          { link: 'https://a.b/1', isoDate: '2020-01-02T03:04:05.000Z' },
          { link: 'https://a.b/2', pubDate: 'not a date' },
        ],
      }),
      feedUrl,
    );

    expect(feed.items[0].date.toISOString()).toBe('2020-01-02T03:04:05.000Z');
    expect(feed.items[1].date.getTime()).toBeGreaterThanOrEqual(before);
  });
});
