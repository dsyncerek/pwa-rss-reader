import type Parser from 'rss-parser';
import sanitizeHtml from 'sanitize-html';
import { sanitizeHtmlConfig } from '../../config/sanitize-html.config';

export interface FeedItem {
  title: string;
  link: string;
  date: Date;
  content: string;
}

export interface Feed {
  title: string;
  link: string;
  icon: string | null;
  items: FeedItem[];
}

export type RawFeedItem = Parser.Item & { 'content:encoded'?: string };
export type RawFeed = Parser.Output<RawFeedItem>;

export function mapFeed(raw: RawFeed, feedUrl: string): Feed {
  const fallbackLink = new URL(feedUrl).origin;

  return {
    title: raw.title?.trim() || fallbackLink,
    link: raw.link || fallbackLink,
    icon: raw.image?.url || null,
    // items without a link can't be opened nor de-duplicated, so they are skipped
    items: raw.items.filter(item => !!item.link).map(mapFeedItem),
  };
}

function mapFeedItem(item: RawFeedItem): FeedItem {
  return {
    title: item.title?.trim() || item.link!,
    link: item.link!,
    date: parseDate(item.isoDate ?? item.pubDate),
    content: sanitizeHtml(item['content:encoded'] ?? item.content ?? '', sanitizeHtmlConfig),
  };
}

function parseDate(value: string | undefined): Date {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? new Date() : date;
}
