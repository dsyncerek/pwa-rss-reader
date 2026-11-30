import Alert from 'react-bootstrap/Alert';

export function ErrorAlert({ message, className }: { message?: string; className?: string }) {
  if (!message) {
    return null;
  }

  return (
    <Alert className={className} variant="danger">
      {message}
    </Alert>
  );
}
