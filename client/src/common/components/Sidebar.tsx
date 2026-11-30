import { Menu } from 'lucide-react';
import { useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Collapse from 'react-bootstrap/Collapse';
import { useLocation } from 'react-router';
import { useBlogDirectory } from '../../features/blog/useBlogDirectory';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { getErrorMessage } from '../utils/getErrorMessage';
import { ContentList } from './ContentList';
import { ErrorAlert } from './ErrorAlert';
import { Loader } from './Loader';

export function Sidebar() {
  const { blogs, categories, isLoading, error } = useBlogDirectory();
  const online = useOnlineStatus();
  const { pathname } = useLocation();
  // the mobile menu stays open only on the page where it was opened, so navigating closes it
  const [expandedOn, setExpandedOn] = useState<string>();
  const expanded = expandedOn === pathname;

  return (
    <header>
      <div className="d-flex justify-content-between align-items-center">
        <h1 className="h2 mb-0">RSS Reader</h1>
        <Button
          className="d-lg-none"
          aria-controls="sidebar-content"
          aria-expanded={expanded}
          aria-label="Toggle navigation"
          onClick={() => setExpandedOn(expanded ? undefined : pathname)}
        >
          <Menu size={20} />
        </Button>
      </div>

      {!online && (
        <Alert className="mt-3 mb-0" variant="warning">
          You are offline. Showing saved content.
        </Alert>
      )}

      <Collapse in={expanded}>
        <div id="sidebar-content" className="d-lg-block">
          <div className="pt-3">
            {isLoading ? <Loader /> : <ErrorAlert message={online ? getErrorMessage(error) : undefined} />}
            <ContentList blogs={blogs} categories={categories} />
          </div>
        </div>
      </Collapse>
    </header>
  );
}
