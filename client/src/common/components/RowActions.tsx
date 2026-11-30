import { Pencil, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import Button from 'react-bootstrap/Button';
import Spinner from 'react-bootstrap/Spinner';

type RowActionsProps = {
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
  children?: ReactNode;
};

export function RowActions({ deleting, onEdit, onDelete, children }: RowActionsProps) {
  return (
    <div className="d-flex gap-2 justify-content-end">
      {children}
      <Button size="sm" variant="outline-primary" onClick={onEdit} aria-label="Edit">
        <Pencil size={16} />
      </Button>
      <Button size="sm" variant="outline-danger" onClick={onDelete} disabled={deleting} aria-label="Delete">
        {deleting ? <Spinner size="sm" aria-hidden /> : <Trash2 size={16} />}
      </Button>
    </div>
  );
}
