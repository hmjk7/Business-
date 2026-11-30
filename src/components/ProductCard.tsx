import { Check, Heart, Scale, ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { useStore } from '../context/storeContext';
import { formatPrice } from '../utils/format';
import ProductImage from './ProductImage';

export function Stars({ rating, count, light = false }: { rating: number; count?: number; light?: boolean }) {
  return <span className={`stars ${light ? 'stars-light' : ''}`} aria-label={`${rating} out of 5 stars${count ? `, ${count} reviews` : ''}`}>
    <span aria-hidden="true">{[1, 2, 3, 4, 5].map((value) => <Star key={value} size={14} fill={value <= Math.round(rating) ? 'currentColor' : 'none'} />)}</span>
    <small>{rating.toFixed(1)}{count !== undefined ? ` (${count})` : ''}</small>
  </span>;
}

export function Price({ product, large = false }: { product: Product; large?: boolean }) {
  const saving = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  return <div className={`price ${large ? 'price-large' : ''}`}><strong>{formatPrice(product.price)}</strong>{product.originalPrice && <><del>{formatPrice(product.originalPrice)}</del>{large && <span className="save-pill">Save {saving}%</span>}</>}</div>;
}

export default function ProductCard({ product, view = 'grid' }: { product: Product; view?: 'grid' | 'list' }) {
  const { wishlist, compare, toggleWishlist, toggleCompare, addToCart, setQuickView } = useStore();
  const saved = wishlist.includes(product.id);
  const compared = compare.includes(product.id);
  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  return <article className={`product-card product-${view}`}>
    <div className="product-media">
      <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`}><ProductImage src={product.images[0]} alt={`${product.brand} ${product.name}`} /></Link>
      <div className="product-badges">{product.newArrival && <span className="badge badge-new">New arrival</span>}{discount > 0 && <span className="badge badge-sale">−{discount}%</span>}{product.stock === 0 && <span className="badge badge-sold">Sold out</span>}</div>
      <div className="product-actions">
        <button className={`product-action ${saved ? 'active' : ''}`} onClick={() => toggleWishlist(product.id)} aria-pressed={saved} aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}><Heart size={19} fill={saved ? 'currentColor' : 'none'} /></button>
        <button className={`product-action ${compared ? 'active' : ''}`} onClick={() => toggleCompare(product.id)} aria-pressed={compared} aria-label={compared ? `Remove ${product.name} from comparison` : `Compare ${product.name}`}><Scale size={19} /></button>
        <button className="product-action quick-view-btn" onClick={() => setQuickView(product)}>Quick view</button>
      </div>
    </div>
    <div className="product-info">
      <div className="product-meta"><span className="brand">{product.brand}</span><span className="category">{product.category}</span></div>
      <Link to={`/product/${product.id}`} className="product-name">{product.name}</Link>
      <div className="product-rating-price"><Stars rating={product.rating} count={product.reviewCount} /><Price product={product} /></div>
      <button className="card-add" disabled={product.stock === 0} onClick={() => addToCart(product.id)} aria-label={`Add ${product.name} to bag`}><ShoppingBag size={17} />Add to bag</button>
      {view === 'list' && <><p className="product-list-description">{product.description}</p><span className="stock-note">{product.stock > 0 ? <><Check size={14} /> In stock</> : 'Currently unavailable'}</span></>}
    </div>
  </article>;
}
