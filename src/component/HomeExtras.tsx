import { ArrowRight, BadgeCheck, Headphones, LockKeyhole, PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import { readStorage, writeStorage } from '../utils/storage';
import ProductImage from './ProductImage';
import { SectionHeading } from './Breadcrumbs';
import { Price, Stars } from './ProductCard';

export function FlashSale() {
  const { products, addToCart } = useStore();
  const [end] = useState(() => { const saved = readStorage('tempo-sale-end', 0); return saved > Date.now() ? saved : Date.now() + 36 * 60 * 60 * 1000; });
  const [remaining, setRemaining] = useState(Math.max(0, end - Date.now()));
  useEffect(() => { writeStorage('tempo-sale-end', end); const timer = window.setInterval(() => setRemaining(Math.max(0, end - Date.now())), 1000); return () => clearInterval(timer); }, [end]);
  const time = [Math.floor(remaining / 3600000), Math.floor(remaining / 60000) % 60, Math.floor(remaining / 1000) % 60];
  return <section className="flash-sale"><div className="page-shell flash-layout"><div className="flash-intro"><span className="eyebrow gold">THE WEEKEND EDIT</span><h2>A little more time.<br /><em>A little less price.</em></h2><p>Selected favorites, thoughtfully reduced. Use <strong>WELCOME10</strong> for an extra 10% off orders over ৳5,000.</p><div className="countdown" aria-label="Sale countdown">{time.map((value, index) => <div key={index}><strong>{String(value).padStart(2, '0')}</strong><span>{['Hours', 'Minutes', 'Seconds'][index]}</span></div>)}</div><Link to="/shop?sort=popularity" className="btn btn-gold">Shop all offers <ArrowRight size={16} /></Link></div><div className="flash-products">{products.filter((product) => product.originalPrice).slice(0, 2).map((product) => <article key={product.id}><Link to={`/product/${product.id}`}><ProductImage src={product.images[0]} alt={product.name} /></Link><div><small>{product.brand}</small><Link to={`/product/${product.id}`}><h3>{product.name}</h3></Link><Stars rating={product.rating} light /><Price product={product} /><button onClick={() => addToCart(product.id)} disabled={!product.stock}>Add to bag <ArrowRight size={15} /></button></div></article>)}</div></div></section>;
}

export function ExclusiveBanner() {
  const { settings, products } = useStore();
  const product = products.find((item) => item.id === settings.collectionProductId) ?? products[0];
  const womens = products.find((item) => item.id === 'p02') ?? product;
  if (!product || !womens) return null;
  return <section className="gender-collections page-shell"><article className="gender-banner men-banner"><ProductImage src={product.images[0]} alt={`${product.name} men's collection`} /><div className="gender-banner-shade" /><div className="gender-banner-copy"><span className="eyebrow gold">{settings.collectionEyebrow}</span><h2>{settings.collectionTitle}</h2><p>{settings.collectionDescription}</p><Link to="/shop?gender=Men" className="gender-link">Explore Men’s Collection <ArrowRight size={16} /></Link></div></article><article className="gender-banner women-banner"><ProductImage src={womens.images[0]} alt={`${womens.name} women's collection`} /><div className="gender-banner-copy"><span className="eyebrow">THE WOMEN’S COLLECTION</span><h2>Elegance for<br />Every Moment</h2><p>Discover refined watches designed to complement your personal style.</p><Link to="/shop?gender=Women" className="gender-link">Explore Women’s Collection <ArrowRight size={16} /></Link></div></article></section>;
}

export function WhyTempo() {
  const values = [
    { icon: BadgeCheck, title: 'Premium quality', text: 'Selected for materials, movements and lasting design.' },
    { icon: ShieldCheck, title: 'Quality assured', text: 'Carefully inspected before every dispatch.' },
    { icon: LockKeyhole, title: 'Secure payment', text: 'Clear options and no stored card details.' },
    { icon: PackageCheck, title: 'Gift packaging', text: 'Presentation-ready, always included.' },
    { icon: Truck, title: 'Fast delivery', text: 'Tracked delivery across Bangladesh.' },
    { icon: Headphones, title: 'Dedicated support', text: 'Thoughtful guidance before and after purchase.' },
  ];
  return <section className="why-section"><div className="page-shell"><SectionHeading eyebrow="THE TEMPO DIFFERENCE" title="Considered at every step" align="center" /><div className="why-grid">{values.map(({ icon: Icon, title, text }) => <article key={title}><Icon size={26} strokeWidth={1.4} /><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>;
}

export function BrandStory() {
  return <section className="brand-story page-shell"><div className="brand-story-image"><ProductImage src="/images/watch-20.jpg" alt="Porto hand-wound watch and its considered mechanical details" /><span>THE TEMPO JOURNAL · NO. 01</span></div><div className="brand-story-copy"><span className="eyebrow">INDEPENDENTLY CURATED IN DHAKA</span><h2>The art of<br /><em>choosing well.</em></h2><p>A watch should do more than tell the hour. It should feel right on your wrist, make sense in your life, and stay meaningful long after the moment you chose it.</p><p>That is why our collection is intentionally focused. We look for balanced proportions, honest materials and dependable movements—then present every detail clearly, so you can choose with confidence.</p><div className="brand-story-principles"><span><b>01</b>Considered selection</span><span><b>02</b>Quality checked with care</span><span><b>03</b>Support beyond delivery</span></div><Link to="/about" className="text-link">Read our story <ArrowRight size={16} /></Link></div></section>;
}

