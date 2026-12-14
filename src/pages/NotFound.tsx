import { Link, useDocumentTitle } from '../router';
import { Icon } from '../components/Icon';

export function NotFound() {
  useDocumentTitle('Not found · Bench Log');
  return (
    <div className="page page--narrow">
      <div className="empty">
        <p className="empty__code" aria-hidden="true">
          404
        </p>
        <h1 className="empty__title">Page not found</h1>
        <p>That page is not on this bench. It may have been moved or the link may be wrong.</p>
        <div className="admin-row-actions">
          <Link to="/" className="btn btn--orange">
            <Icon name="home" size={18} />
            Back to home
          </Link>
          <Link to="/work" className="btn">
            <Icon name="arrowLeft" size={18} />
            All work
          </Link>
        </div>
      </div>
    </div>
  );
}
