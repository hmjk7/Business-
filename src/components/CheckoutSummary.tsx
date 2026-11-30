import { LockKeyhole } from 'lucide-react';
import type { CheckoutForm } from '../types';
import { useStore } from '../context/storeContext';
import { cartDetails } from '../utils/shop';
import { formatPrice } from '../utils/format';
import ProductImage from './ProductImage';

export default function CheckoutSummary({ form }: { form: CheckoutForm }) {
  const { cart, products, coupons, couponCode, settings } = useStore();
  const coupon = coupons.find((item) => item.code === couponCode);
  const totals = cartDetails(cart, products, coupon, form.division, settings.freeShippingThreshold, { inside: settings.deliveryInside, outside: settings.deliveryOutside });
  return <aside className="order-summary checkout-summary"><h2>Your order <span>{cart.reduce((sum, item) => sum + item.quantity, 0)} items</span></h2><div className="checkout-items">{cart.map((item) => { const product = products.find((entry) => entry.id === item.productId); return product ? <div key={item.key}><div className="checkout-item-image"><ProductImage src={product.images[0]} alt={product.name} /><b>{item.quantity}</b></div><span><strong>{product.name}</strong><small>{item.color} / {item.strap}</small></span><em>{formatPrice(product.price * item.quantity)}</em></div> : null; })}</div><dl><div><dt>Subtotal</dt><dd>{formatPrice(totals.subtotal)}</dd></div>{totals.discount > 0 && <div className="discount-row"><dt>Coupon ({couponCode})</dt><dd>−{formatPrice(totals.discount)}</dd></div>}<div><dt>Delivery ({form.division === 'Dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'})</dt><dd>{totals.delivery ? formatPrice(totals.delivery) : 'Complimentary'}</dd></div></dl><div className="summary-total"><span>Total payable<small>BDT, including applicable taxes</small></span><strong>{formatPrice(totals.total)}</strong></div><p className="secure-note"><LockKeyhole size={14} />Your details stay in this browser demo.</p></aside>;
}
