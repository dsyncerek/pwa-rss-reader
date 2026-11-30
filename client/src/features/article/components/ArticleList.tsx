import { useCallback, useEffect } from 'react';
import Alert from 'react-bootstrap/Alert';
import { useInView } from 'react-intersection-observer';
import { ErrorAlert } from '../../../common/components/ErrorAlert';
import { Loader } from '../../../common/components/Loader';
import { getErrorMessage } from '../../../common/utils/getErrorMessage';
import { useGetArticlesInfiniteQuery, useSetArticleReadMutation } from '../article.api';
import type { ArticleFilter } from '../Article';
import { ArticleTile } from './ArticleTile';

const PRELOAD_MARGIN = 400;

export function ArticleList({ filter }: { filter: ArticleFilter }) {
  const { data, error, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useGetArticlesInfiniteQuery(filter);
  const [setArticleRead] = useSetArticleReadMutation();
  // start loading the next page a bit before the user reaches the end
  const { ref: endRef, inView: endInView, entry: endEntry } = useInView({ rootMargin: `${PRELOAD_MARGIN}px` });
  const articles = data?.pages.flatMap(page => page.items) ?? [];

  useEffect(() => {
    // `inView` is reported asynchronously and may still be stale right after a page was rendered
    const nearEnd = endEntry && endEntry.target.getBoundingClientRect().top < window.innerHeight + PRELOAD_MARGIN;

    if (endInView && nearEnd && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [endInView, endEntry, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const markAsRead = useCallback((id: string) => void setArticleRead({ id, read: true }), [setArticleRead]);

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <ErrorAlert message={getErrorMessage(error)} />

      {!error && articles.length === 0 && <Alert variant="info">No articles found.</Alert>}

      <div className="row g-3 row-cols-1 row-cols-md-2 row-cols-xl-3">
        {articles.map(article => (
          <div className="col" key={article.id}>
            <ArticleTile article={article} onMarkAsRead={markAsRead} />
          </div>
        ))}
      </div>

      <div ref={endRef} />
      {isFetchingNextPage && <Loader />}
    </>
  );
}
