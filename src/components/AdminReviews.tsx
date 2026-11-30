import { useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { useStore } from '../context/storeContext';
import { formatDate } from '../utils/format';
import ProductImage from './ProductImage';
import { Stars } from './ProductCard';
import { ConfirmDialog } from './UI';

export default function AdminReviews() {
  const { products, deleteReview } = useStore();
  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState<{ productId: string; reviewId: string } | null>(null);
  const reviews = products.flatMap((product) => product.reviews.map((review) => ({ ...review, product }))).filter((review) => `${review.author} ${review.title} ${review.product.name}`.toLowerCase().includes(query.toLowerCase()));
  return <section className="admin-panel"><div className="admin-section-toolbar"><div><h2>Review management <span>{reviews.length}</span></h2><p>Read customer feedback and moderate visible demo reviews.</p></div></div><div className="admin-filters"><div><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, authors or titles…" /></div><span>{reviews.length} visible reviews</span></div><div className="review-admin-list">{reviews.map((review) => <article key={review.id}><ProductImage src={review.product.images[0]} alt={review.product.name} /><div><small>{review.product.name} · {formatDate(review.date)}</small><Stars rating={review.rating} /><h3>{review.title}</h3><p>{review.comment}</p><span>By {review.author} · {review.verified ? 'Demo verified purchase' : 'Customer review'}</span></div><button onClick={() => setDeleting({ productId: review.product.id, reviewId: review.id })} aria-label="Delete review"><Trash2 size={16} /></button></article>)}</div>{!reviews.length && <p className="admin-empty-message">No reviews match your search.</p>}<ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => deleting && deleteReview(deleting.productId, deleting.reviewId)} title="Remove this review?" message="The review will no longer appear on its product page and the total review count will decrease." confirmLabel="Remove review" /></section>;
}
