import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PageLoader() {
  return <div className="page-loader page-shell" aria-label="Loading page"><div className="skeleton skeleton-title" /><div className="skeleton skeleton-text" /><div className="skeleton-grid">{[1, 2, 3, 4].map((item) => <div key={item}><div className="skeleton skeleton-image" /><div className="skeleton skeleton-text" /><div className="skeleton skeleton-short" /></div>)}</div></div>;
}

export default function NotFound() {
  return <div className="not-found page-shell"><span>404</span><h1>Time took a different turn.</h1><p>The page you’re looking for doesn’t exist, but your next favorite watch might be just a click away.</p><Link to="/" className="btn btn-navy"><ArrowLeft size={16} />Return home</Link><Link to="/shop" className="text-link">Explore the collection</Link></div>;
}
