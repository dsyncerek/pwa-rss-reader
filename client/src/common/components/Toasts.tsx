import Toast from 'react-bootstrap/Toast';
import ToastContainer from 'react-bootstrap/ToastContainer';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { hideToast, selectToasts } from '../../app/toast.slice';

export function Toasts() {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector(selectToasts);

  return (
    <ToastContainer position="top-end" className="p-3 position-fixed" aria-live="polite">
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          bg={toast.variant}
          autohide={toast.variant === 'success'}
          delay={5000}
          onClose={() => dispatch(hideToast(toast.id))}
        >
          <Toast.Header>
            <strong className="me-auto">{toast.variant === 'success' ? 'Success' : 'Error'}</strong>
          </Toast.Header>
          <Toast.Body className="text-white">{toast.message}</Toast.Body>
        </Toast>
      ))}
    </ToastContainer>
  );
}
