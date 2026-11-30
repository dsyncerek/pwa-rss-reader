import { Check, ExternalLink } from 'lucide-react';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import { Link } from 'react-router';
import type { Article } from '../Article';
import { ArticleMeta } from './ArticleMeta';

type ArticleTileProps = {
  article: Article;
  onMarkAsRead: (id: string) => void;
};

export function ArticleTile({ article, onMarkAsRead }: ArticleTileProps) {
  return (
    <Card as="article" className={article.read ? 'h-100 article-read' : 'h-100'}>
      <Card.Body className="d-flex flex-column gap-2">
        <h2 className="h5 mb-0">
          <Link to={`/article/${article.id}`} className="stretched-link text-reset text-decoration-none">
            {article.title}
          </Link>
        </h2>
        <ArticleMeta article={article} />
        <div className="d-flex gap-2 mt-auto pt-2 position-relative z-1">
          <Button size="sm" variant="outline-primary" href={article.link} target="_blank" rel="noreferrer">
            <ExternalLink size={14} className="me-1" />
            Original
          </Button>
          {!article.read && (
            <Button size="sm" variant="outline-secondary" onClick={() => onMarkAsRead(article.id)}>
              <Check size={14} className="me-1" />
              Mark as read
            </Button>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}
