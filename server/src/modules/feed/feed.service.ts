import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import Parser from 'rss-parser';
import { type Feed, mapFeed, type RawFeed, type RawFeedItem } from './feed.mapper';

@Injectable()
export class FeedService {
  private readonly parser = new Parser<object, RawFeedItem>({
    timeout: 10_000,
    headers: { 'User-Agent': 'pwa-rss-reader/2.0 (+https://github.com/dsyncerek/pwa-rss-reader)' },
  });

  public async fetchFeed(url: string): Promise<Feed> {
    let raw: RawFeed;

    try {
      raw = await this.parser.parseURL(url);
    } catch (error) {
      throw new UnprocessableEntityException(`Could not read RSS feed from ${url}.`, { cause: error });
    }

    return mapFeed(raw, url);
  }
}
