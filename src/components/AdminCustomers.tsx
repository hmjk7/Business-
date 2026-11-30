import { useMemo, useState } from 'react';
import { Eye, Mail, Search } from 'lucide-react';
import type { Order } from '../types';
import { useStore } from '../context/storeContext';
import { formatDate, formatPrice } from '../utils/format';
import { Modal } from './UI';

export default function AdminCustomers() {
  const { orders } = useStore();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; email: string; phone: string; orders: Order[]; spent: number }>();
    orders.forEach((order) => { const current = map.get(order.customer.email) ?? { ...order.customer, orders: [], spent: 0 }; current.orders.push(order); current.spent += order.status === 'Cancelled' ? 0 : order.total; map.set(order.customer.email, current); });
    return [...map.values()].sort((a, b) => b.spent - a.spent);
  }, [orders]);
  const filtered = customers.filter((customer) => `${customer.name} ${customer.email}`.toLowerCase().includes(query.toLowerCase()));
  const customer = customers.find((item) => item.email === selected);
  return <><section className="admin-panel"><div className="admin-section-toolbar"><div><h2>Customer management <span>{customers.length}</span></h2><p>Customers are derived from persisted demonstration checkout records.</p></div></div><div className="admin-filters"><div><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customers…" /></div><span>{filtered.length} customers</span></div><div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>Customer</th><th>Contact</th><th>Orders</th><th>Total spent</th><th>Last order</th><th></th></tr></thead><tbody>{filtered.map((item) => <tr key={item.email}><td><div className="customer-cell"><b>{item.name.charAt(0)}</b><strong>{item.name}</strong></div></td><td>{item.email}<small className="table-subtext">{item.phone}</small></td><td>{item.orders.length}</td><td><strong>{formatPrice(item.spent)}</strong></td><td>{formatDate(item.orders[0].date)}</td><td><button className="table-view-button" onClick={() => setSelected(item.email)} aria-label={`View ${item.name}`}><Eye size={16} /></button></td></tr>)}</tbody></table></div></section><Modal open={Boolean(customer)} onClose={() => setSelected(null)} title={customer?.name ?? 'Customer'} wide>{customer && <div className="customer-modal"><div className="customer-modal-summary"><div className="account-avatar">{customer.name.charAt(0)}</div><div><h3>{customer.name}</h3><p><Mail size={14} />{customer.email}</p><p>{customer.phone}</p></div><div><span>Total orders<strong>{customer.orders.length}</strong></span><span>Total spent<strong>{formatPrice(customer.spent)}</strong></span></div></div><h3>Order history</h3>{customer.orders.map((order) => <div className="customer-order-row" key={order.id}><div><strong>{order.id}</strong><small>{formatDate(order.date)}</small></div><span className={`status status-${order.status.toLowerCase()}`}>{order.status}</span><strong>{formatPrice(order.total)}</strong></div>)}<p className="demo-note">Guest checkout records are included. No customer passwords or payment details are stored here.</p></div>}</Modal></>;
}
