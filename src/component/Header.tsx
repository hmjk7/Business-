import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Heart, Menu, Scale, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { useStore } from '../context/storeContext';
import SearchDialog from './SearchDialog';

export function Brand({ light = false }: { light?: boolean }) {
  const { settings } = useStore();
  return <span className={`brand ${light ? 'brand-light' : ''}`}>{settings.logoUrl ? <img className="brand-custom-logo" src={settings.logoUrl} alt={`${settings.brandName} logo`} /> : <svg viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="16.5" /><path d="M21 10v11l7.5 4.5M16 3h10M16 39h10" /><circle cx="21" cy="21" r="1.6" /></svg>}<span>{settings.brandName}<small>DHAKA · EST. 2018</small></span></span>;
}

const mainLinks = [{ to: '/', label: 'Home' }, { to: '/shop', label: 'Shop' }, { to: '/#collections', label: 'Collections' }, { to: '/shop?category=Smart', label: 'Smart Watches' }, { to: '/shop?category=Classic', label: 'Classic Watches' }, { to: '/about', label: 'About' }, { to: '/contact', label: 'Contact' }];

export default function Header() {
  const { cart, wishlist, compare, settings } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const location = useLocation();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeCategory = new URLSearchParams(location.search).get('category');
  const navigationActive = (label: string, to: string) => {
    if (label === 'Home') return location.pathname === '/' && !location.hash;
    if (label === 'Collections') return location.pathname === '/' && location.hash === '#collections';
    if (label === 'Shop') return location.pathname === '/shop' && !activeCategory;
    if (label === 'Smart Watches') return location.pathname === '/shop' && activeCategory === 'Smart';
    if (label === 'Classic Watches') return location.pathname === '/shop' && activeCategory === 'Classic';
    return location.pathname === to;
  };
  useEffect(() => { setMenuOpen(false); }, [location.pathname, location.search]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key === 'k') { event.preventDefault(); setSearchOpen(true); } };
    document.addEventListener('keydown', handler); return () => document.removeEventListener('keydown', handler);
  }, []);
  return <>
    <div className="announcement"><span>Discover timeless craftsmanship · {settings.announcement}</span><Link to="/shop">Shop the collection <span>→</span></Link><small>Demonstration store</small></div>
    <header className="site-header"><div className="header-inner">
      <button className="mobile-menu-btn icon-btn" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={22} /></button>
      <Link to="/" className="logo-link" aria-label="TEMPO home"><Brand /></Link>
      <nav className="desktop-nav" aria-label="Main navigation">{mainLinks.map((link) => <Link key={link.label} to={link.to} className={navigationActive(link.label, link.to) ? 'active' : ''} aria-current={navigationActive(link.label, link.to) ? 'page' : undefined}>{link.label}</Link>)}</nav>
      <div className="header-actions"><button className="search-trigger" onClick={() => setSearchOpen(true)} aria-label="Search"><Search size={20} /><span>Search</span><kbd>⌘ K</kbd></button><Link to="/account" className="icon-btn desktop-icon" aria-label="Account"><UserRound size={20} /></Link><Link to="/wishlist" className="icon-btn count-icon desktop-icon" aria-label={`Wishlist with ${wishlist.length} items`}><Heart size={20} />{wishlist.length > 0 && <b>{wishlist.length}</b>}</Link><Link to="/compare" className={`icon-btn count-icon desktop-icon ${compare.length ? 'has-items' : ''}`} aria-label={`Compare ${compare.length} watches`}><Scale size={20} />{compare.length > 0 && <b>{compare.length}</b>}</Link><Link to="/cart" className="cart-trigger" aria-label={`Shopping bag with ${cartCount} items`}><ShoppingBag size={20} /><span>Bag</span><b>{cartCount}</b></Link></div>
    </div></header>
    <div className={`drawer-overlay ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(false)} />
    <aside className={`mobile-drawer ${menuOpen ? 'open' : ''}`} aria-label="Mobile navigation" aria-hidden={!menuOpen}><div className="drawer-head"><Brand /><button className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X /></button></div>
      <button className="drawer-search" onClick={() => { setMenuOpen(false); setSearchOpen(true); }}><Search size={19} />Search watches</button>
      <nav>{mainLinks.map((link) => <NavLink key={link.label} to={link.to}>{link.label}<span>↗</span></NavLink>)}<button className="drawer-accordion" onClick={() => setCollectionsOpen(!collectionsOpen)}>More collections <ChevronDown className={collectionsOpen ? 'rotated' : ''} size={17} /></button>{collectionsOpen && <div className="drawer-subnav">{['Sports', 'Minimalist', 'Digital', 'Couple', 'Kids'].map((category) => <Link key={category} to={`/shop?category=${category}`}>{category} watches</Link>)}</div>}<Link to="/account">My account<span>↗</span></Link><Link to="/wishlist">Wishlist ({wishlist.length})<span>↗</span></Link><Link to="/compare">Compare ({compare.length})<span>↗</span></Link></nav>
      <div className="drawer-note"><small>NEED A HAND?</small><a href={`tel:${settings.contactPhone}`}>{settings.contactPhone}</a><span>Sat–Thu, 10am–7pm</span></div>
    </aside><SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
  </>;
}
