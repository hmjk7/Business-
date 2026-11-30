import { useState, type FormEvent } from 'react';
import { ArrowRight, BadgeCheck, Quote } from 'lucide-react';
import ProductImage from './ProductImage';
import { SectionHeading } from './Breadcrumbs';
import { Stars } from './ProductCard';
import { syncNewsletterSubscriber } from '../services/firebaseStore';
import { readStorage, writeStorage } from '../utils/storage';

export function Testimonials() {
  const reviews = [
    { name: 'Nusrat Jahan', role: 'Product designer · Dhaka', image: '/images/customer-01.jpg', text: 'The whole experience felt personal. My Aria arrived beautifully wrapped, and it is somehow even more elegant in real life.' },
    { name: 'Samiul Haque', role: 'Photographer · Chattogram', image: '/images/customer-02.jpg', text: 'The team helped me compare two automatics without any pressure. Great advice, quick delivery, and a watch I reach for every day.' },
    { name: 'Mehjabin Rahman', role: 'Architect · Dhaka', image: '/images/customer-03.jpg', text: 'I ordered a pair as an anniversary gift. The packaging, handwritten note and little details made it feel genuinely special.' },
  ];
  return <section className="section page-shell testimonials"><SectionHeading eyebrow="FROM OUR COMMUNITY" title="Good times, shared" align="center" /><div className="testimonial-grid">{reviews.map((review) => <article key={review.name}><Quote size={28} strokeWidth={1} /><Stars rating={5} /><blockquote>“{review.text}”</blockquote><div><ProductImage src={review.image} alt={review.name} /><span><strong>{review.name}</strong><small>{review.role}</small></span><BadgeCheck size={17} /></div></article>)}</div></section>;
}

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const subscribe = (event: FormEvent) => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) { setMessage('Please enter a valid email address.'); return; }
    const normalized = email.trim().toLowerCase();
    const subscribers = readStorage<string[]>('tempo-subscribers', []);
    writeStorage('tempo-subscribers', [...new Set([...subscribers, normalized])]);
    void syncNewsletterSubscriber(normalized);
    setMessage('You’re on the list. Welcome to TEMPO.'); setEmail('');
  };
  return <section className="newsletter"><div className="newsletter-inner page-shell"><div><span className="eyebrow gold">THE TEMPO LETTER</span><h2>Join Our Newsletter</h2><p>Be the first to discover new arrivals, exclusive offers and timeless watch stories.</p></div><form onSubmit={subscribe} noValidate><label htmlFor="newsletter-email">Email address</label><div><input id="newsletter-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /><button className="btn btn-gold" type="submit">Subscribe <ArrowRight size={16} /></button></div><span className="form-message" aria-live="polite">{message}</span><small>By subscribing, you agree to receive TEMPO updates. Unsubscribe anytime.</small></form></div></section>;
}
