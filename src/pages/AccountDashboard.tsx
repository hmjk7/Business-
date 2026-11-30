import { useState } from 'react';
import { Heart, LogOut, MapPin, Package, Settings, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import { formatPrice } from '../utils/format';
import ProductImage from '../components/ProductImage';
import { EmptyState } from '../components/UI';
import AccountOrders from '../components/AccountOrders';
import AccountAddresses from '../components/AccountAddresses';
import AccountProfile from '../components/AccountProfile';

export default function AccountDashboard() {
  const { user, logout, wishlist, products } = useStore();
  const [tab, setTab] = useState('orders');
  if (!user) return null;
  const saved = products.filter((product) => wishlist.includes(product.id));
  const tabs = [{ id: 'orders', label: 'Order history', icon: Package }, { id: 'wishlist', label: 'Wishlist', icon: Heart }, { id: 'addresses', label: 'Saved addresses', icon: MapPin }, { id: 'profile', label: 'Profile details', icon: Settings }];
  return <div className="account-dashboard page-shell"><div className="account-welcome"><span className="eyebrow">YOUR PERSONAL SPACE</span><h1>Hello, {user.name.split(' ')[0]}.</h1><p>Everything you’ve chosen and everywhere you’re going, together.</p></div><div className="account-layout"><aside className="account-sidebar"><div className="account-avatar">{user.name.charAt(0).toUpperCase()}</div><strong>{user.name}</strong><span>{user.email}</span>{user.role === 'admin' && <Link to="/admin" className="admin-account-link"><ShieldCheck size={15} />Admin dashboard</Link>}<nav>{tabs.map(({ id, label, icon: Icon }) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}><Icon size={17} />{label}{id === 'wishlist' && <b>{saved.length}</b>}</button>)}</nav><button className="logout-button" onClick={logout}><LogOut size={17} />Sign out</button></aside>
    <section className="account-content">{tab === 'orders' && <AccountOrders />}{tab === 'wishlist' && <><div className="account-section-head"><h2>Your wishlist</h2><Link to="/wishlist" className="text-link">Open wishlist →</Link></div>{saved.length ? <div className="account-saved-grid">{saved.map((product) => <Link to={`/product/${product.id}`} key={product.id}><ProductImage src={product.images[0]} alt={product.name} /><small>{product.brand}</small><strong>{product.name}</strong><span>{formatPrice(product.price)}</span></Link>)}</div> : <EmptyState icon={<Heart size={34} />} title="No saved watches" description="Save any watch with the heart icon to see it here." action={<Link to="/shop" className="btn btn-outline">Browse watches</Link>} />}</>}{tab === 'addresses' && <AccountAddresses />}{tab === 'profile' && <AccountProfile />}</section></div></div>;
}
