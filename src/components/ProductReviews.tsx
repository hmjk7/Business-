import { useState, type FormEvent } from 'react';
import { BadgeCheck, Star } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../context/storeContext';
import { formatDate } from '../utils/format';
import { Modal } from './UI';
import { Stars } from './ProductCard';

export default function ProductReviews({ product }: { product: Product }) {
  const { addReview, user } = useStore();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [author, setAuthor] = useState(user?.name ?? '');
  const [error, setError] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!author.trim() || !title.trim() || comment.trim().length < 10) { setError('Add your name, a title, and at least 10 characters about your experience.'); return; }
    addReview(product.id, { id: `review-${Date.now()}`, author, title, comment, rating, date: new Date().toISOString(), verified: false });
    setOpen(false); setTitle(''); setComment(''); setError('');
  };
  return <div className="reviews-panel" id="reviews"><div className="review-summary"><div><strong>{product.rating.toFixed(1)}</strong><Stars rating={product.rating} /><small>Based on {product.reviewCount} customer reviews</small></div><div>{[5, 4, 3, 2, 1].map((star) => <span key={star}><small>{star} star</small><i><b style={{ width: `${star === 5 ? 76 : star === 4 ? 19 : star === 3 ? 4 : 1}%` }} /></i></span>)}</div><button className="btn btn-outline" onClick={() => setOpen(true)}>Write a review</button></div>
    <div className="review-list">{product.reviews.length ? product.reviews.map((review) => <article key={review.id}><div className="review-head"><div><Stars rating={review.rating} /><h3>{review.title}</h3></div><time>{formatDate(review.date)}</time></div><p>{review.comment}</p><footer><strong>{review.author}</strong>{review.verified ? <span><BadgeCheck size={14} />Verified demo purchase</span> : <span>Customer review</span>}</footer></article>) : <p>No reviews yet. Share the first impressions of this timepiece.</p>}</div>
    <Modal open={open} onClose={() => setOpen(false)} title="Share your experience"><form className="stack-form" onSubmit={submit}><div className="rating-input"><span>Your rating</span><div>{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} onClick={() => setRating(value)} aria-label={`${value} stars`}><Star fill={value <= rating ? 'currentColor' : 'none'} /></button>)}</div></div><label>Your name<input value={author} onChange={(event) => setAuthor(event.target.value)} required /></label><label>Review title<input value={title} onChange={(event) => setTitle(event.target.value)} required /></label><label>Your review<textarea value={comment} onChange={(event) => setComment(event.target.value)} rows={4} required /></label>{error && <p className="form-error">{error}</p>}<button className="btn btn-navy" type="submit">Publish demo review</button><small className="demo-note">This review is stored only in this browser.</small></form></Modal>
  </div>;
}
