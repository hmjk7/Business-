import { Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import { formatDate, formatPrice } from '../utils/format';
import ProductImage from '../components/ProductImage';
import { EmptyState } from '../components/UI';

export default function AccountOrders() {
  const { user, orders } = useStore();
  const userOrders = user?.role === 'admin' ? orders : orders.filter((order) => order.userId === user?.id);
  return <><div className="account-section-head"><h2>Order history</h2><span>{userOrders.length} orders</span></div>{userOrders.length ? <div className="account-orders">{userOrders.map((order) => <details key={order.id}><summary><div><small>ORDER</small><strong>{order.id}</strong></div><div><small>PLACED</small><strong>{formatDate(order.date)}</strong></div><div><small>TOTAL</small><strong>{formatPrice(order.total)}</strong></div><span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span></summary><div className="account-order-details">{order.items.map((item) => <div key={item.productId}><ProductImage src={item.image} alt={item.name} /><span><strong>{item.name}</strong><small>{item.variation} · Qty {item.quantity}</small></span><em>{formatPrice(item.unitPrice * item.quantity)}</em></div>)}<Link to={`/order/${order.id}`} className="text-link">View full order details →</Link></div></details>)}</div> : <EmptyState icon={<Package size={34} />} title="No orders here yet" description="Your completed demo orders will appear here, with every detail close at hand." action={<Link to="/shop" className="btn btn-navy">Start exploring</Link>} />}</>;
}
