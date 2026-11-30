import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { useStore } from '../context/storeContext';
import ProductImage from './ProductImage';
import { formatPrice } from '../utils/format';

export default function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { products } = useStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const matches = query.trim() ? products.filter((product) => `${product.name} ${product.brand} ${product.category} ${product.type}`.toLowerCase().includes(query.toLowerCase())).slice(0, 6) : products.filter((product) => product.bestSeller).slice(0, 4);
  useEffect(() => { if (open) window.setTimeout(() => input.current?.focus(), 100); }, [open]);
  const submit = () => { if (query.trim()) { navigate(`/shop?search=${encodeURIComponent(query.trim())}`); onClose(); } };
  return <>{open && <button className="search-screen" onClick={onClose} aria-label="Close search" />}
    <section className={`search-dialog ${open ? 'open' : ''}`} role="dialog" aria-modal="true" aria-label="Search watches" aria-hidden={!open}>
      <div className="search-input-wrap"><Search size={22} /><input ref={input} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} placeholder="Search by name, brand or collection…" aria-label="Search products" /><button className="icon-btn" onClick={onClose} aria-label="Close search"><X size={21} /></button></div>
      <div className="search-body"><p className="eyebrow">{query ? `${matches.length} suggested ${matches.length === 1 ? 'watch' : 'watches'}` : 'Popular right now'}</p>
        {matches.length ? <div className="search-results">{matches.map((product) => <Link to={`/product/${product.id}`} onClick={onClose} key={product.id}><ProductImage src={product.images[0]} alt="" /><span><small>{product.brand}</small><strong>{product.name}</strong><em>{formatPrice(product.price)}</em></span><ArrowRight size={17} /></Link>)}</div> : <div className="search-no-results"><p>No watches match “{query}”.</p><Link className="text-link" to="/shop" onClick={onClose}>Browse the complete collection</Link></div>}
        {query && matches.length > 0 && <button className="btn btn-navy search-all" onClick={submit}>See all results <ArrowRight size={16} /></button>}
      </div>
    </section></>;
}
