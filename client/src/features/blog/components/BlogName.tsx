import type { Blog } from '../Blog';

export function BlogName({ blog }: { blog: Pick<Blog, 'name' | 'icon'> }) {
  return (
    <span className="d-inline-flex align-items-center gap-2">
      {blog.icon && <img className="blog-icon" src={blog.icon} alt="" loading="lazy" />}
      {blog.name}
    </span>
  );
}
