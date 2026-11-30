import { useState } from 'react';
import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import { formatPrice } from '../utils/format';
import Breadcrumbs from '../components/Breadcrumbs';
import ProductImage from '../components/ProductImage';
import { Stars } from '../components/ProductCard';
import { ConfirmDialog, EmptyState } from '../components/UI';

export default function Wishlist() {
  const { wishlist, products, toggleWishlist, addToCart } = useStore();
  const [removing, setRemoving] = useState<string | null>(null);
  const saved = products.filter((product) => wishlist.includes(product.id));
  return <div className="page-shell wishlist-page"><Breadcrumbs items={[{ label: 'Wishlist' }]} /><div className="page-title-row"><div><span className="eyebrow">YOUR PERSONAL EDIT</span><h1>Saved for later <sup>{saved.length}</sup></h1><p>A place for the pieces you keep thinking about.</p></div>{saved.length > 0 && <Link to="/shop" className="text-link">Discover more <ArrowRight size={15} /></Link>}</div>
    {saved.length ? <div className="wishlist-grid">{saved.map((product) => <article className="wishlist-card" key={product.id}><Link to={`/product/${product.id}`} className="wishlist-image"><ProductImage src={product.images[0]} alt={product.name} /></Link><button className="wishlist-remove" onClick={() => setRemoving(product.id)} aria-label={`Remove ${product.name}`}><Trash2 size={17} /></button><div><small>{product.brand}</small><Link to={`/product/${product.id}`}><h2>{product.name}</h2></Link><Stars rating={product.rating} count={product.reviewCount} /><strong>{formatPrice(product.price)}</strong><p className={product.stock ? 'in-stock' : 'out-stock'}>{product.stock ? `${product.stock} in stock` : 'Out of stock'}</p><button className="btn btn-navy" disabled={!product.stock} onClick={() => { if (product.stock && addToCart(product.id)) toggleWishlist(product.id); }}><ShoppingBag size={16} />Move to bag</button></div></article>)}</div> : <EmptyState icon={<Heart size={38} />} title="Keep an eye on something" description="Tap the heart on any watch to save it here. Your personal edit will be waiting when you return." action={<Link to="/shop" className="btn btn-navy">Find your watch <ArrowRight size={16} /></Link>} />}<ConfirmDialog open={Boolean(removing)} onClose={() => setRemoving(null)} onConfirm={() => removing && toggleWishlist(removing)} title="Remove from your wishlist?" message="You can save this watch again at any time from the collection." />
  </div>;
}
