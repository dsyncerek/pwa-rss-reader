import { Plus, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import Spinner from 'react-bootstrap/Spinner';
import Table from 'react-bootstrap/Table';
import { useAppDispatch } from '../../../app/store';
import { showError, showSuccess } from '../../../app/toast.slice';
import { Loader } from '../../../common/components/Loader';
import { RowActions } from '../../../common/components/RowActions';
import { getErrorMessage } from '../../../common/utils/getErrorMessage';
import { useDeleteBlogMutation, useRefreshBlogMutation } from '../blog.api';
import type { Blog, SaveBlog } from '../Blog';
import { useBlogDirectory } from '../useBlogDirectory';
import { BlogName } from './BlogName';
import { SaveBlogModal } from './SaveBlogModal';

export function ManageBlogs() {
  const dispatch = useAppDispatch();
  const { blogs, categories, categoryById, isLoading } = useBlogDirectory();
  const [deleteBlog, { isLoading: deleting, originalArgs: deletingId }] = useDeleteBlogMutation();
  const [refreshBlog, { isLoading: refreshing, originalArgs: refreshingId }] = useRefreshBlogMutation();
  const [editing, setEditing] = useState<SaveBlog>();

  const run = async (action: () => Promise<unknown>, successMessage: string) => {
    try {
      await action();
      dispatch(showSuccess(successMessage));
    } catch (error) {
      dispatch(showError(getErrorMessage(error as Parameters<typeof getErrorMessage>[0]) ?? ''));
    }
  };

  const remove = (blog: Blog) => {
    if (window.confirm(`Delete "${blog.name}" and all of its articles?`)) {
      void run(() => deleteBlog(blog.id).unwrap(), 'Blog has been deleted.');
    }
  };

  return (
    <section>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Blogs</h2>
        <Button
          onClick={() => setEditing({ rss: '', categoryId: '' })}
          disabled={categories.length === 0}
          title={categories.length === 0 ? 'Add a category first' : undefined}
          aria-label="Add blog"
        >
          <Plus size={20} />
        </Button>
      </div>

      <Table responsive bordered className="align-middle">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {blogs.map(blog => (
            <tr key={blog.id}>
              <td>
                <a href={blog.link} target="_blank" rel="noreferrer">
                  <BlogName blog={blog} />
                </a>
              </td>
              <td>{categoryById.get(blog.categoryId)?.name}</td>
              <td className="text-nowrap">
                <RowActions
                  deleting={deleting && deletingId === blog.id}
                  onEdit={() => setEditing(blog)}
                  onDelete={() => remove(blog)}
                >
                  <Button
                    size="sm"
                    variant="outline-secondary"
                    disabled={refreshing && refreshingId === blog.id}
                    onClick={() => void run(() => refreshBlog(blog.id).unwrap(), `"${blog.name}" has been refreshed.`)}
                    aria-label="Refresh"
                  >
                    {refreshing && refreshingId === blog.id ? (
                      <Spinner size="sm" aria-hidden />
                    ) : (
                      <RefreshCw size={16} />
                    )}
                  </Button>
                </RowActions>
              </td>
            </tr>
          ))}
          {!isLoading && blogs.length === 0 && (
            <tr>
              <td colSpan={3}>No blogs yet.</td>
            </tr>
          )}
        </tbody>
      </Table>
      {isLoading && <Loader />}

      {editing && (
        <SaveBlogModal
          key={editing.id ?? 'new'}
          blog={editing}
          categories={categories}
          onHide={() => setEditing(undefined)}
        />
      )}
    </section>
  );
}
