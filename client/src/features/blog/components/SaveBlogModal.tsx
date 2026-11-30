import { useState } from 'react';
import Form from 'react-bootstrap/Form';
import { useAppDispatch } from '../../../app/store';
import { showSuccess } from '../../../app/toast.slice';
import { SaveModal } from '../../../common/components/SaveModal';
import { getErrorMessage } from '../../../common/utils/getErrorMessage';
import type { Category } from '../../category/Category';
import { useSaveBlogMutation } from '../blog.api';
import type { SaveBlog } from '../Blog';

type SaveBlogModalProps = {
  blog: SaveBlog;
  categories: Category[];
  onHide: () => void;
};

/** Mount with a `key` per edited blog, so the form starts from its values. */
export function SaveBlogModal({ blog, categories, onHide }: SaveBlogModalProps) {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState(blog);
  const [saveBlog, { isLoading, error }] = useSaveBlogMutation();
  const isNew = !blog.id;

  const submit = async () => {
    await saveBlog(form).unwrap();
    dispatch(showSuccess(isNew ? 'Blog has been added.' : 'Blog has been updated.'));
    onHide();
  };

  return (
    <SaveModal
      show
      title={isNew ? 'Add blog' : 'Edit blog'}
      submitLabel={isNew ? 'Add' : 'Save'}
      saving={isLoading}
      error={getErrorMessage(error)}
      onHide={onHide}
      onSubmit={() => void submit().catch(() => undefined)}
    >
      <Form.Group controlId="blog-rss" className="mb-3">
        <Form.Label>RSS feed URL</Form.Label>
        <Form.Control
          type="url"
          value={form.rss}
          onChange={e => setForm({ ...form, rss: e.target.value })}
          disabled={!isNew}
          required
          autoFocus={isNew}
          placeholder="https://example.com/feed.xml"
        />
      </Form.Group>
      <Form.Group controlId="blog-category">
        <Form.Label>Category</Form.Label>
        <Form.Select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} required>
          <option value="" disabled>
            Select category
          </option>
          {categories.map(category => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Form.Select>
      </Form.Group>
    </SaveModal>
  );
}
