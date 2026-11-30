import { ArrowRight, ArrowUpRight, Headphones, LockKeyhole, RotateCcw, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';
import { SectionHeading } from '../components/Breadcrumbs';
import { ExclusiveBanner, WhyTempo } from '../components/HomeExtras';
import { Newsletter } from '../components/HomeSocial';
import WatchStories from '../components/WatchStories';

const galleryCategories = [
  { title: "Men's Watches", subtitle: 'Quiet confidence, every day', image: '/images/watch-01.jpg', to: '/shop?gender=Men' },
  { title: "Women's Watches", subtitle: 'Refined in every detail', image: '/images/watch-02.jpg', to: '/shop?gender=Women' },
  { title: 'Sports Watches', subtitle: 'Built for the pace of life', image: '/images/watch-24.jpg', to: '/shop?category=Sports' },
  { title: 'Luxury Watches', subtitle: 'Exceptional materials and craft', image: '/images/watch-03.jpg', to: '/shop?category=Luxury' },
  { title: 'Smart Watches', subtitle: 'Intelligence on your wrist', image: '/images/watch-06.jpg', to: '/shop?category=Smart' },
  { title: 'Accessories & Care', subtitle: 'Straps, sizing and watch-care guidance', image: '/images/watch-17.jpg', to: '/contact', cta: 'Ask our specialists' },
];

export default function Home() {
  const { products, settings } = useStore();
  const featured = products.filter((product) => product.bestSeller).slice(0, 5);
  const showcaseBrands = [...new Set(products.map((product) => product.brand))].slice(0, 7);
  const heroLines = settings.heroTitle.split('\n');
  return <>
    <section className="hero reference-hero"><div className="hero-content"><span className="eyebrow">{settings.heroEyebrow}</span><h1>{heroLines.map((line, index) => <span className={index > 0 ? 'hero-title-emphasis' : ''} key={`${line}-${index}`}>{line}{index < heroLines.length - 1 && <br />}</span>)}</h1><p>{settings.heroDescription}</p><div className="hero-actions"><Link to="/shop" className="btn btn-navy">Shop collection <ArrowRight size={17} /></Link><Link to="/about" className="btn hero-story-button">Discover our story <ArrowUpRight size={17} /></Link></div><div className="hero-details"><span><ShieldCheck size={16} />Quality checked</span><span><LockKeyhole size={16} />Secure shopping</span><span><RotateCcw size={16} />Easy returns</span><span><Headphones size={16} />Dedicated support</span></div></div>
      <div className="hero-visual"><ProductImage src="/images/watch-03.jpg" alt="Celeste Moonphase luxury watch" loading="eager" /><div className="hero-image-shade" /><div className="hero-caption"><span>THE SIGNATURE EDIT · 01</span><p>Celeste Moonphase<br /><small>Mechanical poetry, beautifully considered.</small></p><Link to="/product/p03" aria-label="View Celeste Moonphase"><ArrowUpRight /></Link></div></div>
    </section>
    <section className="brand-showcase page-shell" aria-label="Demonstration watch labels"><span className="brand-showcase-label">THE TEMPO DIRECTORY</span><div>{showcaseBrands.map((brand, index) => <span className={`showcase-brand showcase-brand-${index % 3}`} key={brand}>{brand}</span>)}</div><small>Fictional labels curated for this demonstration</small></section>
    <section className="section page-shell reference-categories" id="collections"><div className="section-top"><SectionHeading eyebrow="SHOP BY CATEGORY" title="Find the Perfect Watch" description="From daily essentials to future heirlooms, discover the piece that feels like you." /><Link to="/shop" className="text-link">View the complete collection <ArrowRight size={15} /></Link></div><div className="category-grid reference-category-grid">{galleryCategories.map((category) => <Link to={category.to} className="category-card" key={category.title}><div className="category-image"><ProductImage src={category.image} alt={category.title} /></div><div className="reference-category-info"><div><h3>{category.title}</h3><p>{category.subtitle}</p></div><span>{category.cta ?? 'Explore'} <ArrowUpRight size={15} /></span></div></Link>)}</div></section>
    <section className="section featured-section reference-bestsellers"><div className="page-shell"><div className="section-top"><SectionHeading eyebrow="FEATURED PRODUCTS" title="Our Bestsellers" description="The pieces our community chooses most, selected for enduring design and everyday versatility." /><Link to="/shop?sort=popularity" className="text-link">Shop all bestsellers <ArrowRight size={15} /></Link></div><div className="product-grid home-products">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div></div></section>
    <ExclusiveBanner />
    <WhyTempo />
    <WatchStories />
    <Newsletter />
  </>;
}
