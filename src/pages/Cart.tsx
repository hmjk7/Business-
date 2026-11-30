import { useState } from 'react';
import { ArrowLeft, ArrowRight, LockKeyhole, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import { cartDetails } from '../utils/shop';
import { formatPrice } from '../utils/format';
import Breadcrumbs from '../components/Breadcrumbs';
import ProductImage from '../components/ProductImage';
import { ConfirmDialog, EmptyState } from '../components/UI';

export default function Cart() {
  const { cart, products, updateCartQuantity, removeFromCart, clearCart, couponCode, coupons, applyCoupon, clearCoupon, settings } = useStore();
  const [code, setCode] = useState(couponCode);
  const [message, setMessage] = useState('');
  const [removing, setRemoving] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const coupon = coupons.find((item) => item.code === couponCode);
  const totals = cartDetails(cart, products, coupon, 'Dhaka', settings.freeShippingThreshold, { inside: settings.deliveryInside, outside: settings.deliveryOutside });
  const lines = cart.map((item) => ({ item, product: products.find((product) => product.id === item.productId) })).filter((line) => line.product);
  const remaining = Math.max(0, settings.freeShippingThreshold - totals.subtotal + totals.discount);
  const apply = () => { const result = applyCoupon(code); setMessage(result.ok ? '' : result.message); };
  if (!lines.length) return <div className="page-shell cart-page"><Breadcrumbs items={[{ label: 'Shopping bag' }]} /><EmptyState icon={<ShoppingBag size={38} />} title="Your bag is waiting" description="Find a timepiece worth making time for. Your selected watches will appear here." action={<Link className="btn btn-navy" to="/shop">Explore the collection <ArrowRight size={16} /></Link>} /></div>;
  return <div className="page-shell cart-page"><Breadcrumbs items={[{ label: 'Shopping bag' }]} /><div className="page-title-row"><div><span className="eyebrow">YOUR SELECTION</span><h1>Shopping bag <sup>{lines.length}</sup></h1></div><button className="text-link muted" onClick={() => setClearing(true)}>Clear bag</button></div>
    <div className="shipping-progress"><Truck size={19} /><div><p>{remaining > 0 ? <>You’re <strong>{formatPrice(remaining)}</strong> away from complimentary delivery.</> : <strong>You’ve unlocked complimentary delivery.</strong>}</p><div><span style={{ width: `${Math.min(100, (totals.subtotal - totals.discount) / settings.freeShippingThreshold * 100)}%` }} /></div></div></div>
    <div className="cart-layout"><div className="cart-lines"><div className="cart-line-head"><span>Product</span><span>Quantity</span><span>Total</span></div>{lines.map(({ item, product }) => product && <article className="cart-line" key={item.key}><Link to={`/product/${product.id}`}><ProductImage src={product.images[0]} alt={product.name} /></Link><div className="cart-line-info"><small>{product.brand}</small><Link to={`/product/${product.id}`}><h3>{product.name}</h3></Link><p>{item.color} / {item.strap}</p><span>{formatPrice(product.price)} each</span><button onClick={() => setRemoving(item.key)}><Trash2 size={14} />Remove</button></div><div className="quantity"><button onClick={() => updateCartQuantity(item.key, item.quantity - 1)} aria-label={`Decrease ${product.name} quantity`}>−</button><span>{item.quantity}</span><button onClick={() => updateCartQuantity(item.key, item.quantity + 1)} disabled={item.quantity >= product.stock} aria-label={`Increase ${product.name} quantity`}>+</button></div><strong className="cart-line-total">{formatPrice(product.price * item.quantity)}</strong></article>)}<Link to="/shop" className="text-link continue-link"><ArrowLeft size={16} />Continue shopping</Link></div>
      <aside className="order-summary"><h2>Order summary</h2><dl><div><dt>Subtotal</dt><dd>{formatPrice(totals.subtotal)}</dd></div>{totals.discount > 0 && <div className="discount-row"><dt>Discount ({couponCode})</dt><dd>−{formatPrice(totals.discount)}</dd></div>}<div><dt>Estimated delivery</dt><dd>{totals.delivery ? formatPrice(totals.delivery) : 'Complimentary'}</dd></div></dl>
        <div className="coupon-box"><label htmlFor="coupon">Have a promo code?</label>{couponCode ? <div className="applied-coupon"><span><b>{couponCode}</b> applied</span><button onClick={() => { clearCoupon(); setCode(''); }} aria-label="Remove coupon"><X size={16} /></button></div> : <div><input id="coupon" value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder="Enter code" /><button onClick={apply}>Apply</button></div>}{message && <p className="form-error">{message}</p>}<small>Try WELCOME10 or TEMPO500</small></div>
        <div className="summary-total"><span>Estimated total<small>Including applicable taxes</small></span><strong>{formatPrice(totals.total)}</strong></div><Link to="/checkout" className="btn btn-navy checkout-button">Proceed to checkout <ArrowRight size={17} /></Link><p className="secure-note"><LockKeyhole size={14} />Secure demo checkout · No live payments</p>
      </aside></div>
    <ConfirmDialog open={Boolean(removing)} onClose={() => setRemoving(null)} onConfirm={() => removing && removeFromCart(removing)} title="Remove this watch?" message="This item will be removed from your shopping bag. You can always add it again later." />
    <ConfirmDialog open={clearing} onClose={() => setClearing(false)} onConfirm={clearCart} title="Clear your shopping bag?" message="All watches and the applied coupon will be removed from your bag." confirmLabel="Clear bag" />
  </div>;
}
