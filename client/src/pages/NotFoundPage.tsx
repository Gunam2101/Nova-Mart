import { ArrowLeft, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

/**
 * Fallback 404 page for unknown client-side routes.
 */
export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <EmptyState
        icon={<SearchX className="h-6 w-6" />}
        title="Page not found"
        description="The page you are looking for does not exist or may have been moved."
        action={
          <Link to="/">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" />
              Return to NOVA MART Home
            </Button>
          </Link>
        }
      />
    </div>
  );
}
