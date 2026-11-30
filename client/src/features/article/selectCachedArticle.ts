import type { RootState } from '../../app/store';
import { articleApi } from './article.api';
import type { Article } from './Article';

/** Finds an article in any already loaded list, so opening it needs no extra request (and works offline). */
export function selectCachedArticle(state: RootState, id: string): Article | undefined {
  for (const filter of articleApi.util.selectCachedArgsForQuery(state, 'getArticles')) {
    const pages = articleApi.endpoints.getArticles.select(filter)(state).data?.pages ?? [];

    for (const page of pages) {
      const article = page.items.find(item => item.id === id);
      if (article) {
        return article;
      }
    }
  }

  return undefined;
}
