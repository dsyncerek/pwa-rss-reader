import { api } from '../../app/api';
import { showError } from '../../app/toast.slice';
import type { Page } from '../../common/models/Page';
import { getErrorMessage } from '../../common/utils/getErrorMessage';
import type { Article, ArticleFilter } from './Article';

export const articleApi = api.injectEndpoints({
  endpoints: build => ({
    getArticles: build.infiniteQuery<Page<Article>, ArticleFilter, number>({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: lastPage =>
          lastPage.currentPage < lastPage.pageCount ? lastPage.currentPage + 1 : undefined,
      },
      query: ({ queryArg, pageParam }) => ({ url: 'articles', params: { ...queryArg, page: pageParam } }),
      providesTags: ['Article'],
    }),
    getArticle: build.query<Article, string>({
      query: id => `articles/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Article', id }],
    }),
    // optimistic; when offline the service worker queues the request and answers 202
    setArticleRead: build.mutation<Article | null, { id: string; read: boolean }>({
      query: ({ id, read }) => ({ url: `articles/${id}`, method: 'PATCH', body: { read } }),
      async onQueryStarted({ id, read }, lifecycle) {
        const { dispatch, queryFulfilled } = lifecycle;
        const patches = [
          dispatch(
            articleApi.util.updateQueryData('getArticle', id, draft => {
              draft.read = read;
            }),
          ),
          ...articleApi.util.selectCachedArgsForQuery(lifecycle.getState(), 'getArticles').map(filter =>
            dispatch(
              articleApi.util.updateQueryData('getArticles', filter, draft => {
                draft.pages
                  .flatMap(page => page.items)
                  .forEach(article => {
                    if (article.id === id) {
                      article.read = read;
                    }
                  });
              }),
            ),
          ),
        ];

        try {
          await queryFulfilled;
        } catch (error) {
          patches.forEach(patch => patch.undo());
          dispatch(
            showError(getErrorMessage((error as { error?: Parameters<typeof getErrorMessage>[0] }).error) ?? ''),
          );
        }
      },
    }),
  }),
});

export const { useGetArticlesInfiniteQuery, useGetArticleQuery, useSetArticleReadMutation } = articleApi;
