import { BlogName } from '../../blog/components/BlogName';
import { useBlogDirectory } from '../../blog/useBlogDirectory';
import type { Article } from '../Article';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

export function ArticleMeta({ article }: { article: Article }) {
  const { blogById, categoryById } = useBlogDirectory();
  const blog = blogById.get(article.blogId);
  const category = blog && categoryById.get(blog.categoryId);

  return (
    <div className="d-flex flex-wrap column-gap-3 row-gap-1 text-body-secondary small">
      <time dateTime={article.date}>{dateFormat.format(new Date(article.date))}</time>
      {blog && <BlogName blog={blog} />}
      {category && <span>{category.name}</span>}
    </div>
  );
}
