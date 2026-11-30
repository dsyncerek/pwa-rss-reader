import { Plus } from 'lucide-react';
import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import Table from 'react-bootstrap/Table';
import { useAppDispatch } from '../../../app/store';
import { showError, showSuccess } from '../../../app/toast.slice';
import { Loader } from '../../../common/components/Loader';
import { RowActions } from '../../../common/components/RowActions';
import { getErrorMessage } from '../../../common/utils/getErrorMessage';
import { useDeleteCategoryMutation, useGetCategoriesQuery } from '../category.api';
import type { Category, SaveCategory } from '../Category';
import { SaveCategoryModal } from './SaveCategoryModal';

export function ManageCategories() {
  const dispatch = useAppDispatch();
  const { data: categories = [], isLoading } = useGetCategoriesQuery();
  const [deleteCategory, { isLoading: deleting, originalArgs: deletingId }] = useDeleteCategoryMutation();
  const [editing, setEditing] = useState<SaveCategory>();

  const remove = async (category: Category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) {
      return;
    }

    try {
      await deleteCategory(category.id).unwrap();
      dispatch(showSuccess('Category has been deleted.'));
    } catch (error) {
      dispatch(showError(getErrorMessage(error as Parameters<typeof getErrorMessage>[0]) ?? ''));
    }
  };

  return (
    <section>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Categories</h2>
        <Button onClick={() => setEditing({ name: '' })} aria-label="Add category">
          <Plus size={20} />
        </Button>
      </div>

      <Table responsive bordered className="align-middle">
        <thead>
          <tr>
            <th>Name</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {categories.map(category => (
            <tr key={category.id}>
              <td>{category.name}</td>
              <td className="text-nowrap">
                <RowActions
                  deleting={deleting && deletingId === category.id}
                  onEdit={() => setEditing(category)}
                  onDelete={() => void remove(category)}
                />
              </td>
            </tr>
          ))}
          {!isLoading && categories.length === 0 && (
            <tr>
              <td colSpan={2}>No categories yet.</td>
            </tr>
          )}
        </tbody>
      </Table>
      {isLoading && <Loader />}

      {editing && (
        <SaveCategoryModal key={editing.id ?? 'new'} category={editing} onHide={() => setEditing(undefined)} />
      )}
    </section>
  );
}
