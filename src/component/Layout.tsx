import { useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, ArrowUp, Scale, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import QuickView from './QuickView';
import { useStore } from '../context/storeContext';
import ProductImage from './ProductImage';

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [showTop, setShowTop] = useState(false);
  const { compare, products, toggleCompare, settings } = useStore();
  const compared = compare.map((id) => products.find((product) => product.id === id)).filter(Boolean);
  useEffect(() => {
    if (location.hash) window.setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' }), 50);
    else window.scrollTo({ top: 0, behavior: 'instant' });
    const title = location.pathname === '/' ? settings.siteTitle : `${location.pathname.split('/').filter(Boolean).map((part) => part[0].toUpperCase() + part.slice(1)).join(' · ')} | ${settings.brandName}`;
    document.title = title;
  }, [location.pathname, location.search, location.hash, settings.siteTitle, settings.brandName]);
  useEffect(() => {
    const scroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener('scroll', scroll, { passive: true }); return () => window.removeEventListener('scroll', scroll);
  }, []);
  return <><a className="skip-link" href="#main-content">Skip to content</a><Header /><main id="main-content" className="page-transition" key={location.pathname}>{children}</main><Footer /><QuickView />
    {compare.length > 0 && location.pathname !== '/compare' && <aside className="compare-tray"><Scale size={19} /><span>Compare <b>{compare.length}/3</b></span><div>{compared.map((product) => product && <button key={product.id} onClick={() => toggleCompare(product.id)} aria-label={`Remove ${product.name} from comparison`}><ProductImage src={product.images[0]} alt={product.name} /><X size={12} /></button>)}</div><Link to="/compare" className="btn btn-gold">Compare now <ArrowRight size={15} /></Link></aside>}
    <button className={`back-top ${showTop ? 'visible' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"><ArrowUp size={19} /></button>
  </>;
}
