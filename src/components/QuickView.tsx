import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/storeContext';
import { Modal } from './UI';
import ProductImage from './ProductImage';
import { Price, Stars } from './ProductCard';

export default function QuickView() {
  const { quickView: product, setQuickView, addToCart, wishlist, toggleWishlist } = useStore();
  const [quantity, setQuantity] = useState(1);
  if (!product) return null;
  const close = () => { setQuickView(null); setQuantity(1); };
  return <Modal open={Boolean(product)} onClose={close} title="A closer look" wide>
    <div className="quick-content"><ProductImage src={product.images[0]} alt={product.name} />
      <div><span className="eyebrow">{product.brand} · {product.category}</span><h3>{product.name}</h3><Stars rating={product.rating} count={product.reviewCount} /><Price product={product} large /><p>{product.description}</p>
      <div className="quick-stock"><Check size={15} />{product.stock > 0 ? `${product.stock} pieces available` : 'Out of stock'}</div>
      <div className="quick-actions"><div className="quantity"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity">−</button><span>{quantity}</span><button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} aria-label="Increase quantity">+</button></div><button className="btn btn-navy" disabled={!product.stock} onClick={() => { addToCart(product.id, quantity); close(); }}><ShoppingBag size={17} />Add to bag</button><button className="icon-btn bordered" onClick={() => toggleWishlist(product.id)} aria-label="Toggle wishlist"><Heart fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} size={19} /></button></div>
      <Link to={`/product/${product.id}`} onClick={close} className="text-link">View full details <span>↗</span></Link></div>
    </div>
  </Modal>;
}
