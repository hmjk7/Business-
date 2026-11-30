import { useEffect, useState } from 'react';
import { BarChart3, BookOpen, Boxes, ExternalLink, Image, LogOut, Menu, Package, Palette, Settings, ShieldCheck, Star, Tags, UsersRound, Watch, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import { Brand } from '../components/Header';
import AdminLogin from './AdminLogin';
import AdminOverview from '../components/AdminOverview';
import AdminProducts from '../components/AdminProducts';
import AdminOrders from '../components/AdminOrders';
import AdminCustomers from '../components/AdminCustomers';
import AdminInventory from '../components/AdminInventory';
import AdminReviews from '../components/AdminReviews';
import AdminCatalog from '../components/AdminCatalog';
import AdminCoupons from '../components/AdminCoupons';
import AdminContent from '../components/AdminContent';
import AdminSettings from '../components/AdminSettings';
import AdminSecurity from '../components/AdminSecurity';
import AdminBrandMedia from '../components/AdminBrandMedia';
import { applySeoMetadata } from '../utils/seo';

const sections = [
  { id: 'overview', label: 'Overview', icon: BarChart3 }, { id: 'products', label: 'Products', icon: Watch },
  { id: 'orders', label: 'Orders', icon: Package }, { id: 'customers', label: 'Customers', icon: UsersRound },
  { id: 'inventory', label: 'Inventory', icon: Boxes }, { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'catalog', label: 'Categories & brands', icon: Tags }, { id: 'coupons', label: 'Coupons & offers', icon: BookOpen },
  { id: 'content', label: 'Homepage content', icon: Image }, { id: 'brand', label: 'Brand & Media', icon: Palette },
  { id: 'security', label: 'Security', icon: ShieldCheck }, { id: 'settings', label: 'Store settings', icon: Settings },
];

export default function Admin() {
  const { user, logout, products, orders, settings } = useStore();
  const [params, setParams] = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);
  const section = sections.some((item) => item.id === params.get('section')) ? params.get('section')! : 'overview';
  useEffect(() => {
    const sectionLabel = sections.find((item) => item.id === section)?.label ?? 'Overview';
    applySeoMetadata({
      title: `${sectionLabel} | ${settings.brandName} Admin`,
      description: `${settings.brandName} store administration workspace for catalog, orders, inventory, and brand media.`,
      image: '/images/watch-03.jpg',
      imageAlt: `${settings.brandName} store workspace`,
      type: 'website',
      siteName: settings.brandName,
    });
  }, [section, settings.brandName]);
  if (!user || user.role !== 'admin') return <AdminLogin />;
  const select = (id: string) => { setParams(id === 'overview' ? {} : { section: id }); setMobileOpen(false); };
  return <main className="admin-shell"><aside className={`admin-sidebar ${mobileOpen ? 'open' : ''}`}><div className="admin-sidebar-head"><Brand light /><button onClick={() => setMobileOpen(false)} aria-label="Close admin navigation"><X /></button></div><span className="admin-workspace-label">STORE WORKSPACE</span><nav>{sections.map(({ id, label, icon: Icon }) => <button key={id} className={section === id ? 'active' : ''} onClick={() => select(id)}><Icon size={18} /><span>{label}</span>{id === 'products' && <b>{products.length}</b>}{id === 'orders' && <b>{orders.filter((order) => order.status === 'Pending').length}</b>}</button>)}</nav><div className="admin-demo-notice"><strong>Demonstration mode</strong><p>All changes save locally in this browser. No server APIs or live payments are connected.</p></div><Link to="/" className="admin-store-link"><ExternalLink size={16} />View storefront</Link><button className="admin-logout" onClick={logout}><LogOut size={16} />Sign out</button></aside>{mobileOpen && <button className="admin-sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
    <section className="admin-main"><header className="admin-topbar"><button className="admin-mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open admin menu"><Menu /></button><div><span className="eyebrow">{settings.brandName} DHAKA</span><h1>{sections.find((item) => item.id === section)?.label}</h1></div><div className="admin-topbar-right"><span className="admin-mode-pill"><i />Local demo</span><Link to="/" className="btn btn-outline small">View store <ExternalLink size={14} /></Link><div className="admin-user-badge">SA<span><strong>Store Administrator</strong><small>{user.email}</small></span></div></div></header><div className="admin-content">
      {section === 'overview' && <><div className="admin-welcome"><div><h2>Good afternoon, Admin.</h2><p>Here’s what’s happening in your demonstration store.</p></div><span>Last updated {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div><AdminOverview /></>}
      {section === 'products' && <AdminProducts />}{section === 'orders' && <AdminOrders />}{section === 'customers' && <AdminCustomers />}{section === 'inventory' && <AdminInventory />}{section === 'reviews' && <AdminReviews />}{section === 'catalog' && <AdminCatalog />}{section === 'coupons' && <AdminCoupons />}{section === 'content' && <AdminContent />}{section === 'brand' && <AdminBrandMedia />}{section === 'security' && <AdminSecurity />}{section === 'settings' && <AdminSettings />}
    </div></section>
  </main>;
}
