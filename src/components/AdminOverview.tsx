import { useState } from 'react';
import { ArrowUpRight, CircleDollarSign, Clock3, PackageCheck, ShoppingBag, UsersRound, Watch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import { formatDate, formatPrice } from '../utils/format';
import ProductImage from './ProductImage';
import AdminOrderModal from './AdminOrderModal';
import type { Order } from '../types';

export default function AdminOverview() {
  const { products, orders } = useStore();
  const [selected, setSelected] = useState<Order | null>(null);
  const validOrders = orders.filter((order) => order.status !== 'Cancelled');
  const revenue = validOrders.reduce((sum, order) => sum + order.total, 0);
  const customers = new Set(orders.map((order) => order.customer.email)).size;
  const cards = [
    { label: 'Total revenue', value: formatPrice(revenue), note: '+12.8% from previous period', icon: CircleDollarSign },
    { label: 'Total orders', value: orders.length, note: `${orders.filter((order) => order.status === 'Pending').length} awaiting confirmation`, icon: ShoppingBag },
    { label: 'Products', value: products.length, note: `${products.filter((product) => product.stock <= 5).length} low-stock products`, icon: Watch },
    { label: 'Customers', value: customers, note: 'Unique checkout customers', icon: UsersRound },
  ];
  const chartOrders = [...validOrders].sort((a, b) => a.date.localeCompare(b.date));
  const values = chartOrders.map((order) => order.total);
  const max = Math.max(...values, 1);
  const points = values.map((value, index) => `${35 + index * (570 / Math.max(1, values.length - 1))},${190 - value / max * 145}`).join(' ');
  const best = [...products].sort((a, b) => b.popularity - a.popularity).slice(0, 5);
  return <div className="admin-overview"><div className="admin-stat-grid">{cards.map(({ label, value, note, icon: Icon }) => <article key={label}><div><span>{label}</span><Icon size={21} /></div><strong>{value}</strong><small>{note}</small></article>)}</div><div className="admin-mini-stats"><span><Clock3 size={17} /><strong>{orders.filter((order) => ['Pending', 'Confirmed', 'Processing'].includes(order.status)).length}</strong> Open orders</span><span><PackageCheck size={17} /><strong>{orders.filter((order) => order.status === 'Delivered').length}</strong> Completed orders</span><span><strong>{formatPrice(validOrders.length ? revenue / validOrders.length : 0)}</strong> Average order value</span></div>
    <div className="admin-dashboard-grid"><section className="admin-panel sales-overview"><div className="admin-panel-head"><div><h2>Revenue analytics</h2><p>Order value by creation date</p></div><span className="admin-live-badge">Live demo data</span></div>{values.length ? <><div className="sales-chart"><div className="chart-lines"><i /><i /><i /><i /></div><svg viewBox="0 0 640 220" role="img" aria-label="Revenue by order date"><polyline points={points} fill="none" stroke="#C9A96E" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />{values.map((value, index) => <circle key={chartOrders[index].id} cx={35 + index * (570 / Math.max(1, values.length - 1))} cy={190 - value / max * 145} r="5" fill="#101B2D" stroke="#C9A96E" strokeWidth="3" />)}</svg><div className="chart-labels">{chartOrders.map((order) => <span key={order.id}>{new Date(order.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>)}</div></div><div className="chart-legend"><span><i />Revenue</span><strong>{formatPrice(Math.max(...values))} highest order</strong></div></> : <p>No sales data yet.</p>}</section>
      <section className="admin-panel best-products"><div className="admin-panel-head"><div><h2>Best-selling products</h2><p>Based on product popularity</p></div></div>{best.map((product, index) => <div key={product.id}><b>{index + 1}</b><ProductImage src={product.images[0]} alt={product.name} /><span><strong>{product.name}</strong><small>{product.brand}</small></span><em>{product.popularity}%</em></div>)}</section></div>
    <section className="admin-panel recent-orders"><div className="admin-panel-head"><div><h2>Recent orders</h2><p>The latest activity across your store</p></div><Link to="/admin?section=orders" className="text-link">View all <ArrowUpRight size={14} /></Link></div><div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Payment</th><th>Status</th><th>Total</th></tr></thead><tbody>{orders.slice(0, 5).map((order) => <tr key={order.id} onClick={() => setSelected(order)}><td><button>{order.id}</button></td><td>{order.customer.name}</td><td>{formatDate(order.date)}</td><td>{order.payment}</td><td><span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span></td><td><strong>{formatPrice(order.total)}</strong></td></tr>)}</tbody></table></div></section><AdminOrderModal order={selected} onClose={() => setSelected(null)} />
  </div>;
}
