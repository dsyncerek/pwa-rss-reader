import { skipToken } from '@reduxjs/toolkit/query';
import { ExternalLink } from 'lucide-react';
import { useEffect } from 'react';
import Button from 'react-bootstrap/Button';
import { useParams } from 'react-router';
import { useAppSelector } from '../../../app/store';
import { ErrorAlert } from '../../../common/components/ErrorAlert';
import { Loader } from '../../../common/components/Loader';
import { getErrorMessage } from '../../../common/utils/getErrorMessage';
import { useGetArticleQuery, useSetArticleReadMutation } from '../article.api';
import { selectCachedArticle } from '../selectCachedArticle';
import { ArticleMeta } from './ArticleMeta';

export function ArticlePage() {
  const { id = '' } = useParams();
  const cachedArticle = useAppSelector(state => selectCachedArticle(state, id));
  const query = useGetArticleQuery(cachedArticle ? skipToken : id);
  const article = cachedArticle ?? query.data;
  const [setArticleRead] = useSetArticleReadMutation();

  const articleId = article?.id;
  const unread = article?.read === false;

  useEffect(() => {
    if (articleId && unread) {
      void setArticleRead({ id: articleId, read: true });
    }
    // only when a different article is opened, so "mark as unread" sticks
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleId]);

  if (query.isLoading) {
    return <Loader />;
  }

  if (!article) {
    return <ErrorAlert message={getErrorMessage(query.error) ?? 'Article not found.'} />;
  }

  return (
    <article className="article">
      <h2 className="display-6 mb-3">{article.title}</h2>
      <ArticleMeta article={article} />
      <div className="d-flex gap-2 my-4">
        <Button href={article.link} target="_blank" rel="noreferrer">
          <ExternalLink size={16} className="me-1" />
          View original
        </Button>
        <Button
          variant="outline-secondary"
          onClick={() => void setArticleRead({ id: article.id, read: !article.read })}
        >
          Mark as {article.read ? 'unread' : 'read'}
        </Button>
      </div>
      {/* content is sanitized on the server */}
      <div className="article-content" dangerouslySetInnerHTML={{ __html: article.content }} />
    </article>
  );
}
