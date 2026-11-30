import { useState } from 'react';
import Form from 'react-bootstrap/Form';
import { showSuccess } from '../../../app/toast.slice';
import { useAppDispatch } from '../../../app/store';
import { SaveModal } from '../../../common/components/SaveModal';
import { getErrorMessage } from '../../../common/utils/getErrorMessage';
import { useSaveCategoryMutation } from '../category.api';
import type { SaveCategory } from '../Category';

type SaveCategoryModalProps = {
  category: SaveCategory;
  onHide: () => void;
};

/** Mount with a `key` per edited category, so the form starts from its values. */
export function SaveCategoryModal({ category, onHide }: SaveCategoryModalProps) {
  const dispatch = useAppDispatch();
  const [name, setName] = useState(category.name);
  const [saveCategory, { isLoading, error }] = useSaveCategoryMutation();
  const isNew = !category.id;

  const submit = async () => {
    await saveCategory({ id: category.id, name }).unwrap();
    dispatch(showSuccess(isNew ? 'Category has been created.' : 'Category has been updated.'));
    onHide();
  };

  return (
    <SaveModal
      show
      title={isNew ? 'Add category' : 'Edit category'}
      submitLabel={isNew ? 'Add' : 'Save'}
      saving={isLoading}
      error={getErrorMessage(error)}
      onHide={onHide}
      onSubmit={() => void submit().catch(() => undefined)}
    >
      <Form.Group controlId="category-name">
        <Form.Label>Name</Form.Label>
        <Form.Control value={name} onChange={e => setName(e.target.value)} required autoFocus maxLength={100} />
      </Form.Group>
    </SaveModal>
  );
}
