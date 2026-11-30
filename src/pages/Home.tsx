import { ArrowRight, ArrowUpRight, Headphones, LockKeyhole, RotateCcw, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroCoverImage from '../assets/images/hero_watch_cover_1796025527853.jpg';
import { useStore } from '../context/storeContext';
import { formatPrice } from '../utils/format';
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
  const { products, settings, setQuickView } = useStore();
  const featured = products.filter((product) => product.bestSeller).slice(0, 4);
  const spotlight = products.find((product) => product.id === settings.heroProductId) ?? products.find((product) => product.id === 'p03') ?? products.find((product) => product.featured) ?? products[0];
  const heroBackdropSrc = settings.heroImageUrl?.trim() || heroCoverImage;
  const spotlightDiameter = spotlight?.specs['Case diameter'] || spotlight?.specs['Screen size'];
  const spotlightSpecs = spotlight ? [spotlight.type, spotlightDiameter].filter(Boolean).join(' · ') : '';
  const spotlightSummary = spotlight ? `${spotlight.description.split('.')[0]}.` : '';
  const showcaseBrands = [...new Set(products.map((product) => product.brand))].slice(0, 7);
  const heroLines = settings.heroTitle.split('\n');

  return <>
    <section className="hero reference-hero full-cover-hero">
      <div className="hero-cover-backdrop">
        <ProductImage src={heroBackdropSrc} alt={spotlight ? `${spotlight.name} luxury watch hero banner` : 'Luxury mechanical wristwatch on dark honed slate'} loading="eager" />
        <div className="hero-cover-scrim" aria-hidden="true" />
      </div>
      <div className="hero-cover-shell page-shell">
        <div className="hero-content">
          <span className="eyebrow gold">{settings.heroEyebrow}</span>
          <h1>{heroLines.map((line, index) => <span className={index > 0 ? 'hero-title-emphasis' : ''} key={`${line}-${index}`}>{line}{index < heroLines.length - 1 && <br />}</span>)}</h1>
          <p>{settings.heroDescription}</p>
          <div className="hero-actions">
            <Link to="/shop" className="btn btn-gold">Shop collection <ArrowRight size={17} /></Link>
            <Link to="/about" className="btn hero-story-button">Discover our story <ArrowUpRight size={17} /></Link>
          </div>
          <div className="hero-details">
            <span><ShieldCheck size={15} />Quality checked</span>
            <span><LockKeyhole size={15} />Secure shopping</span>
            <span><RotateCcw size={15} />Easy returns</span>
            <span><Headphones size={15} />Dedicated support</span>
          </div>
        </div>
        {spotlight && (
          <aside className="hero-spotlight-card" aria-label={`Featured timepiece: ${spotlight.name}`}>
            <div className="hero-spotlight-media">
              <Link to={`/product/${spotlight.id}`} aria-label={`View ${spotlight.name}`}>
                <ProductImage src={spotlight.images[0]} alt={spotlight.name} loading="eager" />
              </Link>
              <span className="hero-spotlight-tag">Signature Edit</span>
            </div>
            <div className="hero-spotlight-body">
              <div className="hero-spotlight-meta">
                <span>{spotlight.brand}</span>
                {spotlightSpecs && <><span aria-hidden="true">·</span><span>{spotlightSpecs}</span></>}
              </div>
              <div className="hero-spotlight-title-row">
                <div>
                  <h2>{spotlight.name}</h2>
                  <p>{spotlightSummary}</p>
                </div>
                <strong className="hero-spotlight-price">{formatPrice(spotlight.price)}</strong>
              </div>
              <div className="hero-spotlight-actions">
                <Link to={`/product/${spotlight.id}`} className="hero-spotlight-link">
                  Explore piece <ArrowUpRight size={15} />
                </Link>
                <button type="button" className="hero-spotlight-quick" onClick={() => setQuickView(spotlight)}>
                  Quick view
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>
    </section>
    <section className="brand-showcase page-shell" aria-label="Demonstration watch labels"><span className="brand-showcase-label">THE TEMPO DIRECTORY</span><div>{showcaseBrands.map((brand, index) => <span className={`showcase-brand showcase-brand-${index % 3}`} key={brand}>{brand}</span>)}</div><small>Fictional labels curated for this demonstration</small></section>
    <section className="section page-shell reference-categories" id="collections"><div className="section-top"><SectionHeading eyebrow="SHOP BY CATEGORY" title="Find the Perfect Watch" description="From daily essentials to future heirlooms, discover the piece that feels like you." /><Link to="/shop" className="text-link">View the complete collection <ArrowRight size={15} /></Link></div><div className="category-grid reference-category-grid">{galleryCategories.map((category, index) => <Link to={category.to} className="category-card" key={category.title}><div className="category-image"><ProductImage src={category.image} alt={category.title} /><span className="category-card-number">0{index + 1}</span></div><div className="reference-category-info"><div><h3>{category.title}</h3><p>{category.subtitle}</p></div><span>{category.cta ?? 'Explore'} <ArrowUpRight size={15} /></span></div></Link>)}</div></section>
    <section className="section featured-section reference-bestsellers"><div className="page-shell"><div className="section-top"><SectionHeading eyebrow="FEATURED PRODUCTS" title="Our Bestsellers" description="The pieces our community chooses most, selected for enduring design and everyday versatility." /><Link to="/shop?sort=popularity" className="text-link">Shop all bestsellers <ArrowRight size={15} /></Link></div><div className="product-grid home-products">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div></div></section>
    <ExclusiveBanner />
    <WhyTempo />
    <WatchStories />
    <Newsletter />
  </>;
}
