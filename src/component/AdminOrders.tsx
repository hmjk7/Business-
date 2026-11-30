import { useMemo, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import type { Order, OrderStatus } from '../types';
import { useStore } from '../context/storeContext';
import { formatDate, formatPrice } from '../utils/format';
import AdminOrderModal from './AdminOrderModal';

const statuses: OrderStatus[] = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
export default function AdminOrders() {
  const { orders, updateOrderStatus } = useStore();
  const [query, setQuery] = useState(''); const [status, setStatus] = useState('All'); const [selected, setSelected] = useState<Order | null>(null);
  const filtered = useMemo(() => orders.filter((order) => (!query || `${order.id} ${order.customer.name} ${order.customer.email}`.toLowerCase().includes(query.toLowerCase())) && (status === 'All' || order.status === status)), [orders, query, status]);
  return <><section className="admin-panel"><div className="admin-section-toolbar"><div><h2>Order management <span>{orders.length}</span></h2><p>Track fulfillment and keep order records accurate.</p></div></div><div className="order-status-tabs">{['All', ...statuses].map((item) => <button key={item} className={status === item ? 'active' : ''} onClick={() => setStatus(item)}>{item}<b>{item === 'All' ? orders.length : orders.filter((order) => order.status === item).length}</b></button>)}</div><div className="admin-filters"><div><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order or customer…" /></div><span>{filtered.length} orders</span></div><div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Items</th><th>Payment</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>{filtered.map((order) => <tr key={order.id}><td><strong>{order.id}</strong></td><td>{order.customer.name}<small className="table-subtext">{order.customer.email}</small></td><td>{formatDate(order.date)}</td><td>{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td><td>{order.payment}<small className="table-subtext">Demo only</small></td><td><strong>{formatPrice(order.total)}</strong></td><td><select className={`order-status-select status-${order.status.toLowerCase()}`} value={order.status} onChange={(event) => updateOrderStatus(order.id, event.target.value as OrderStatus)} aria-label={`Status for ${order.id}`}>{statuses.map((item) => <option key={item}>{item}</option>)}</select></td><td><button className="table-view-button" onClick={() => setSelected(order)} aria-label={`View ${order.id}`}><Eye size={16} /></button></td></tr>)}</tbody></table></div>{!filtered.length && <p className="admin-empty-message">No orders match these filters.</p>}</section><AdminOrderModal order={selected} onClose={() => setSelected(null)} /></>;
}

