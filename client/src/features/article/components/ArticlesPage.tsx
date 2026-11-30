import { useParams } from 'react-router';
import type { ArticleFilter } from '../Article';
import { ArticleList } from './ArticleList';

type ArticlesPageProps = {
  filterBy?: keyof ArticleFilter;
};

export function ArticlesPage({ filterBy }: ArticlesPageProps) {
  const { id } = useParams();
  const filter: ArticleFilter = filterBy && id ? { [filterBy]: id } : {};

  // remount per filter so scroll-triggered paging starts fresh
  return <ArticleList key={JSON.stringify(filter)} filter={filter} />;
}
