import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Heart, Minus, Plus, Scale, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Product } from '../types';
import { useStore } from '../context/storeContext';
import { Price, Stars } from './ProductCard';

export default function ProductPurchase({ product, onReviews }: { product: Product; onReviews: () => void }) {
  const navigate = useNavigate();
  const { addToCart, wishlist, toggleWishlist, compare, toggleCompare } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState(product.colors[0].name);
  const [strap, setStrap] = useState(product.straps[0]);
  useEffect(() => { setQuantity(1); setColor(product.colors[0].name); setStrap(product.straps[0]); }, [product.id]);
  const saved = wishlist.includes(product.id);
  return <div className="product-purchase"><span className="eyebrow">{product.brand} · {product.category}</span><h1>{product.name}</h1><div className="detail-rating"><button onClick={onReviews}><Stars rating={product.rating} count={product.reviewCount} /></button><span>SKU: {product.sku}</span></div><Price product={product} large /><p className="detail-description">{product.description}</p>
    <div className="stock-detail">{product.stock > 0 ? <><Check size={15} /><strong>In stock</strong>{product.stock <= 5 && <span>Only {product.stock} left—ready to dispatch</span>}</> : <strong>Currently out of stock</strong>}</div>
    <div className="variation"><div><span>Colour: <strong>{color}</strong></span></div><div className="color-swatches">{product.colors.map((option) => <button key={option.name} className={color === option.name ? 'active' : ''} onClick={() => setColor(option.name)} aria-label={`Select ${option.name}`} title={option.name}><i style={{ background: option.hex }} />{color === option.name && <Check size={13} />}</button>)}</div></div>
    <div className="variation"><div><span>Strap: <strong>{strap}</strong></span></div><div className="strap-options">{product.straps.map((option) => <button className={strap === option ? 'active' : ''} onClick={() => setStrap(option)} key={option}>{option}</button>)}</div></div>
    <div className="purchase-actions"><div className="quantity"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity"><Minus size={16} /></button><span>{quantity}</span><button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} aria-label="Increase quantity"><Plus size={16} /></button></div><button className="btn btn-navy add-detail" disabled={!product.stock} onClick={() => addToCart(product.id, quantity, color, strap)}><ShoppingBag size={18} />Add to bag</button><button className={`icon-btn bordered ${saved ? 'active' : ''}`} onClick={() => toggleWishlist(product.id)} aria-label="Toggle wishlist"><Heart fill={saved ? 'currentColor' : 'none'} /></button></div>
    <button className="btn btn-gold buy-now" disabled={!product.stock} onClick={() => { if (addToCart(product.id, quantity, color, strap)) navigate('/checkout'); }}>Buy now <ArrowRight size={17} /></button><button className="compare-detail" onClick={() => toggleCompare(product.id)}><Scale size={16} />{compare.includes(product.id) ? 'Remove from comparison' : 'Add to comparison'}</button>
    <div className="delivery-note"><Truck size={22} /><div><strong>Estimated delivery: 2–5 business days</strong><span>Inside Dhaka 1–2 days · Nationwide 2–5 days</span></div></div>
    <div className="purchase-accordions"><details open><summary>Warranty & authenticity <ChevronDown size={16} /></summary><p>{product.specs.Warranty ?? '1-year service warranty'} covering manufacturing faults. Every demonstration product is a fictional design—not branded merchandise.</p></details><details><summary>Returns & exchanges <ChevronDown size={16} /></summary><p>Request a return within 7 days of delivery. Items must be unworn with original packaging. Personalized and final-sale pieces are excluded.</p></details><details><summary>Our packaging <ChevronDown size={16} /></summary><p><ShieldCheck size={15} /> Quality checked, securely packed and gift-ready at no extra charge.</p></details></div>
  </div>;
}
