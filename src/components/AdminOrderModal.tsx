import { useState } from 'react';
import { CreditCard, Mail, MapPin, Phone, RefreshCw, Truck } from 'lucide-react';
import type { Order, OrderStatus } from '../types';
import { useStore } from '../context/storeContext';
import { formatDate, formatPrice } from '../utils/format';
import { Modal } from './UI';
import ProductImage from './ProductImage';

const statuses: OrderStatus[] = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrderModal({ order: selected, onClose }: { order: Order | null; onClose: () => void }) {
  const { orders, updateOrderStatus, refreshOrderTracking } = useStore();
  const [refreshing, setRefreshing] = useState(false);
  const order = orders.find((item) => item.id === selected?.id) ?? selected;
  const handleRefresh = async () => {
    if (!order) return;
    setRefreshing(true);
    try { await refreshOrderTracking(order.id); } finally { setRefreshing(false); }
  };
  return <Modal open={Boolean(order)} onClose={onClose} title={order ? `Order ${order.id}` : 'Order'} wide>{order && <div className="admin-order-modal"><div className="admin-order-modal-top"><div><span>Placed {formatDate(order.date)}</span><span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span></div><div className="admin-toolbar-actions"><button type="button" className="btn btn-outline" onClick={() => void handleRefresh()} disabled={refreshing}><RefreshCw size={14} />{refreshing ? 'Checking…' : 'Refresh Sellify tracking'}</button><label>Update status<select value={order.status} onChange={(event) => updateOrderStatus(order.id, event.target.value as OrderStatus)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label></div></div><div className="admin-order-columns"><div><h3>Customer & delivery</h3><p><strong>{order.customer.name}</strong></p><p><Mail size={14} />{order.customer.email}</p><p><Phone size={14} />{order.customer.phone}</p><p><MapPin size={14} />{order.address.address}, {order.address.area}, {order.address.district}, {order.address.division}</p>{(order.shippingCarrier || order.trackingNumber || order.sellifyOrderNumber) && <p><Truck size={14} />{order.sellifyOrderNumber ? `Sellify ${order.sellifyOrderNumber} · ` : ''}{order.shippingCarrier || 'Carrier pending'}{order.trackingNumber ? ` (${order.trackingNumber})` : ''}</p>}</div><div><h3>Payment</h3><p><CreditCard size={14} />{order.payment}</p><p>{order.paymentReference ? `Reference: ${order.paymentReference}` : 'Payable on delivery'}</p><p className="demo-note">{order.sellifySynced ? 'Synced with Sellify Dashboard.' : 'Local & Firebase order record.'}</p></div></div><div className="admin-order-items">{order.items.map((item) => <div key={`${item.productId}-${item.variation}`}><ProductImage src={item.image} alt={item.name} /><span><strong>{item.name}</strong><small>{item.variation} · Qty {item.quantity}</small></span><em>{formatPrice(item.unitPrice * item.quantity)}</em></div>)}</div><dl className="admin-order-totals"><div><dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div><div><dt>Discount</dt><dd>−{formatPrice(order.discount)}</dd></div><div><dt>Delivery</dt><dd>{formatPrice(order.delivery)}</dd></div><div><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div></dl></div>}</Modal>;
}
