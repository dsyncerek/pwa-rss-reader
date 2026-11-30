import ListGroup from 'react-bootstrap/ListGroup';
import { NavLink } from 'react-router';
import { BlogName } from '../../features/blog/components/BlogName';
import type { Blog } from '../../features/blog/Blog';
import type { Category } from '../../features/category/Category';

type ContentListProps = {
  blogs: Blog[];
  categories: Category[];
};

export function ContentList({ blogs, categories }: ContentListProps) {
  return (
    <nav className="d-flex flex-column gap-2">
      <ListGroup horizontal className="text-center">
        <ListGroup.Item action as={NavLink} to="/" end className="flex-fill">
          All articles
        </ListGroup.Item>
        <ListGroup.Item action as={NavLink} to="/manage" className="flex-fill">
          Manage
        </ListGroup.Item>
      </ListGroup>

      {categories.map(category => (
        <ListGroup key={category.id}>
          <ListGroup.Item action as={NavLink} to={`/category/${category.id}`} className="fw-medium">
            {category.name}
          </ListGroup.Item>

          {blogs
            .filter(blog => blog.categoryId === category.id)
            .map(blog => (
              <ListGroup.Item key={blog.id} action as={NavLink} to={`/blog/${blog.id}`} className="ps-5">
                <BlogName blog={blog} />
              </ListGroup.Item>
            ))}
        </ListGroup>
      ))}
    </nav>
  );
}
