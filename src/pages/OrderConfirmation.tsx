import { useState } from 'react';
import { Check, CheckCircle2, Clipboard, MapPin, PackageCheck, Printer, RefreshCw, ShoppingBag, Truck } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import { formatDate, formatPrice } from '../utils/format';
import Breadcrumbs from '../components/Breadcrumbs';
import ProductImage from '../components/ProductImage';
import { EmptyState } from '../components/UI';

export default function OrderConfirmation() {
  const { id } = useParams();
  const location = useLocation();
  const { orders, notify, refreshOrderTracking } = useStore();
  const [refreshing, setRefreshing] = useState(false);
  const order = orders.find((item) => item.id === id);
  if (!order) return <div className="page-shell section"><EmptyState icon={<ShoppingBag size={38} />} title="Order not found" description="This order number is not available in this browser’s demo data." action={<Link to="/account" className="btn btn-navy">View my orders</Link>} /></div>;
  const fresh = Boolean((location.state as { confirmed?: boolean } | null)?.confirmed);
  const copy = () => { navigator.clipboard?.writeText(order.id); notify('Order number copied.'); };
  const handleTrackRefresh = async () => {
    setRefreshing(true);
    try { await refreshOrderTracking(order.id); } finally { setRefreshing(false); }
  };
  return <div className="order-confirmation page-shell"><Breadcrumbs items={[{ label: 'Order confirmation' }]} /><div className="confirmation-hero"><div className="success-icon">{fresh ? <CheckCircle2 size={42} /> : <PackageCheck size={42} />}</div><span className="eyebrow">{fresh ? 'THANK YOU FOR CHOOSING TEMPO' : 'DEMO ORDER DETAILS'}</span><h1>{fresh ? 'Your order is in good hands.' : `Order ${order.id}`}</h1><p>{fresh ? `Thank you, ${order.customer.name.split(' ')[0]}. Your order has been created successfully.` : `Current status: ${order.status}. Order placed on ${formatDate(order.date)}.`}</p><div className="order-number"><span>ORDER NUMBER</span><strong>{order.id}</strong><button onClick={copy} aria-label="Copy order number"><Clipboard size={16} /></button></div><small>Keep this number to track your order status and fulfillment updates.</small></div>
    <div className="confirmation-grid"><section className="confirmation-card"><div className="confirmation-card-title"><h2>Order summary</h2><span>{formatDate(order.date)}</span></div><div className="confirmation-items">{order.items.map((item) => <div key={`${item.productId}-${item.variation}`}><ProductImage src={item.image} alt={item.name} /><span><Link to={`/product/${item.productId}`}><strong>{item.name}</strong></Link><small>{item.variation}</small><small>Quantity: {item.quantity}</small></span><em>{formatPrice(item.unitPrice * item.quantity)}</em></div>)}</div><dl className="confirmation-totals"><div><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>{order.discount > 0 && <div className="discount-row"><dt>Discount {order.coupon && `(${order.coupon})`}</dt><dd>−{formatPrice(order.discount)}</dd></div>}<div><dt>Delivery</dt><dd>{order.delivery ? formatPrice(order.delivery) : 'Complimentary'}</dd></div><div><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div></dl></section>
      <div><section className="confirmation-card confirmation-info"><h2>Delivery information</h2><div><MapPin size={19} /><p><strong>{order.customer.name}</strong>{order.address.address}<br />{order.address.area}, {order.address.district}<br />{order.address.division}, Bangladesh<br />{order.customer.phone}</p></div><hr /><div><Truck size={19} /><p><strong>Estimated arrival</strong>{order.address.division === 'Dhaka' ? '1–2 business days' : '2–5 business days'} after dispatch<br /><span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span>{(order.shippingCarrier || order.trackingNumber) && <><br /><small>{order.shippingCarrier || 'Carrier'}{order.trackingNumber ? ` · ${order.trackingNumber}` : ''}</small></>}</p></div><hr /><div><Check size={19} /><p><strong>{order.payment}</strong>{order.paymentReference ? <>Reference: {order.paymentReference}<br /></> : <>Payable when delivered<br /></>}<small>{order.sellifyOrderNumber ? `Sellify order ${order.sellifyOrderNumber}` : 'Storefront checkout record'}</small></p></div></section><button className="btn btn-outline print-order" type="button" onClick={() => void handleTrackRefresh()} disabled={refreshing}><RefreshCw size={16} />{refreshing ? 'Checking tracking…' : 'Refresh live tracking'}</button><button className="btn btn-outline print-order" onClick={() => window.print()}><Printer size={16} />Print order details</button></div></div>
    <div className="confirmation-actions"><Link to="/shop" className="btn btn-navy">Continue shopping</Link><Link to="/account" className="text-link">View order history →</Link></div>
  </div>;
}
