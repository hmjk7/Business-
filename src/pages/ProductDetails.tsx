import { useEffect, useState } from 'react';
import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import Breadcrumbs, { SectionHeading } from '../components/Breadcrumbs';
import ProductCard from '../components/ProductCard';
import ProductGallery from '../components/ProductGallery';
import ProductPurchase from '../components/ProductPurchase';
import ProductReviews from '../components/ProductReviews';
import { EmptyState } from '../components/UI';

export default function ProductDetails() {
  const { id } = useParams();
  const { products, recentlyViewed, addRecentlyViewed } = useStore();
  const product = products.find((item) => item.id === id);
  const [tab, setTab] = useState<'overview' | 'specs' | 'reviews'>('overview');
  useEffect(() => { if (id) addRecentlyViewed(id); }, [id]);
  useEffect(() => setTab('overview'), [id]);
  if (!product) return <div className="page-shell section"><EmptyState icon={<ShoppingBag size={35} />} title="This watch is no longer here" description="The piece may have been removed from our collection. Discover another timepiece instead." action={<Link to="/shop" className="btn btn-navy">Explore all watches</Link>} /></div>;
  const related = products.filter((item) => item.id !== product.id && (item.category === product.category || item.brand === product.brand)).slice(0, 4);
  const recent = recentlyViewed.filter((item) => item !== product.id).map((item) => products.find((entry) => entry.id === item)).filter(Boolean).slice(0, 4);
  const openReviews = () => { setTab('reviews'); window.setTimeout(() => document.getElementById('product-information')?.scrollIntoView({ behavior: 'smooth' }), 30); };
  return <>
    <div className="page-shell product-page"><Breadcrumbs items={[{ label: 'Shop', to: '/shop' }, { label: product.category, to: `/shop?category=${product.category}` }, { label: product.name }]} />
      <div className="product-detail-layout"><ProductGallery key={product.id} product={product} /><ProductPurchase product={product} onReviews={openReviews} /></div>
      <section className="product-information" id="product-information"><div className="detail-tabs" role="tablist"><button className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')} role="tab">Overview</button><button className={tab === 'specs' ? 'active' : ''} onClick={() => setTab('specs')} role="tab">Specifications</button><button className={tab === 'reviews' ? 'active' : ''} onClick={() => setTab('reviews')} role="tab">Reviews ({product.reviewCount})</button></div>
        {tab === 'overview' && <div className="overview-panel"><div><span className="eyebrow">DESIGNED TO BE LIVED IN</span><h2>Details make the difference.</h2><p>{product.description} Thoughtful proportions and reliable construction make it a natural companion for years to come.</p></div><ul>{product.features.map((feature) => <li key={feature}><Check size={16} />{feature}</li>)}</ul></div>}
        {tab === 'specs' && <div className="spec-panel"><div><span className="eyebrow">THE FINER DETAILS</span><h2>Technical specifications</h2><p>Only specifications relevant to this {product.type.toLowerCase()} are shown.</p></div><dl>{Object.entries(product.specs).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></div>}
        {tab === 'reviews' && <ProductReviews product={product} />}
      </section>
    </div>
    {related.length > 0 && <section className="section related-section"><div className="page-shell"><div className="section-top"><SectionHeading eyebrow="YOU MAY ALSO LIKE" title="Complete the collection" /><Link to="/shop" className="text-link">View all <ArrowRight size={15} /></Link></div><div className="product-grid home-products">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></div></section>}
    {recent.length > 0 && <section className="section page-shell"><SectionHeading eyebrow="PICK UP WHERE YOU LEFT OFF" title="Recently viewed" /><div className="product-grid home-products">{recent.map((item) => item && <ProductCard key={item.id} product={item} />)}</div></section>}
  </>;
}
