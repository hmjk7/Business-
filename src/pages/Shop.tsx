import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Grid2X2, List, RotateCcw, Search, SlidersHorizontal, Watch, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import { filterAndSortProducts } from '../utils/shop';
import ProductCard from '../components/ProductCard';
import Breadcrumbs from '../components/Breadcrumbs';
import ShopFilters, { emptyFilters, type ShopFilterState } from '../components/ShopFilters';
import { EmptyState } from '../components/UI';

export default function Shop() {
  const { products, customBrands, customCategories } = useStore();
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState<ShopFilterState>({ ...emptyFilters, category: params.get('category') || 'All', search: params.get('search') || '', genders: params.get('gender') ? [params.get('gender')!] : [] });
  const [sort, setSort] = useState(params.get('sort') || 'featured');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [visible, setVisible] = useState(12);
  const [mobileFilters, setMobileFilters] = useState(false);
  useEffect(() => {
    setFilters((current) => ({ ...current, category: params.get('category') || 'All', search: params.get('search') || current.search, genders: params.get('gender') ? [params.get('gender')!] : current.genders }));
    setSort(params.get('sort') || 'featured'); setVisible(12);
  }, [params]);
  useEffect(() => setVisible(12), [filters, sort]);
  useEffect(() => { document.body.style.overflow = mobileFilters ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [mobileFilters]);
  const filtered = useMemo(() => filterAndSortProducts(products, filters, sort), [products, filters, sort]);
  const activeCount = filters.brands.length + filters.genders.length + filters.colors.length + filters.types.length + (filters.category !== 'All' ? 1 : 0) + (filters.inStock ? 1 : 0) + (filters.minRating > 0 ? 1 : 0) + (filters.maxPrice < 100000 || filters.minPrice > 0 ? 1 : 0);
  const search = () => { const next = new URLSearchParams(params); filters.search ? next.set('search', filters.search) : next.delete('search'); next.delete('category'); setParams(next); setFilters({ ...filters, category: 'All' }); };
  const clear = () => { setFilters(emptyFilters); setSort('featured'); setParams({}); };
  return <>
    <div className="shop-hero"><div className="page-shell"><Breadcrumbs items={[{ label: 'Shop' }]} /><span className="eyebrow">THE COMPLETE COLLECTION</span><h1>{filters.category === 'All' ? 'Find your next timepiece.' : `${filters.category} watches.`}</h1><p>From quiet classics to connected companions, discover a watch that feels entirely your own.</p></div></div>
    <div className="shop-layout page-shell"><aside className="desktop-filters"><ShopFilters products={products} filters={filters} setFilters={setFilters} customCategories={customCategories} customBrands={customBrands} /></aside>
      <div className="shop-content"><div className="shop-search"><Search size={19} /><input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} onKeyDown={(event) => event.key === 'Enter' && search()} placeholder="Search this collection…" aria-label="Search this collection" />{filters.search && <button onClick={() => { setFilters({ ...filters, search: '' }); const next = new URLSearchParams(params); next.delete('search'); setParams(next); }} aria-label="Clear search"><X size={16} /></button>}<button onClick={search}>Search</button></div>
        <div className="shop-toolbar"><div><button className="mobile-filter-button" onClick={() => setMobileFilters(true)}><SlidersHorizontal size={17} /> Filters {activeCount > 0 && <b>{activeCount}</b>}</button><p><strong>{filtered.length}</strong> {filtered.length === 1 ? 'watch' : 'watches'}</p></div><div className="shop-sort"><label htmlFor="sort">Sort by</label><div><select id="sort" value={sort} onChange={(event) => { setSort(event.target.value); const next = new URLSearchParams(params); next.set('sort', event.target.value); setParams(next); }}><option value="featured">Featured</option><option value="newest">Newest first</option><option value="popularity">Most popular</option><option value="rating">Highest rated</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><ChevronDown size={14} /></div><button className={view === 'grid' ? 'active' : ''} onClick={() => setView('grid')} aria-label="Grid view"><Grid2X2 size={18} /></button><button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')} aria-label="List view"><List size={19} /></button></div></div>
        {activeCount > 0 && <div className="active-filters">{filters.category !== 'All' && <button onClick={() => { setFilters({ ...filters, category: 'All' }); const next = new URLSearchParams(params); next.delete('category'); setParams(next); }}>{filters.category} <X size={13} /></button>}{[...filters.brands, ...filters.genders, ...filters.colors, ...filters.types].map((item) => <span key={item}>{item}</span>)}{filters.inStock && <span>In stock</span>}<button onClick={clear}><RotateCcw size={12} /> Clear all</button></div>}
        {filtered.length ? <><div className={`product-grid shop-products ${view === 'list' ? 'list-view' : ''}`}>{filtered.slice(0, visible).map((product) => <ProductCard key={product.id} product={product} view={view} />)}</div>{visible < filtered.length && <div className="load-more"><p>Showing {Math.min(visible, filtered.length)} of {filtered.length} watches</p><div><span style={{ width: `${visible / filtered.length * 100}%` }} /></div><button className="btn btn-outline" onClick={() => setVisible((count) => count + 8)}>Load more watches</button></div>}</> : <EmptyState icon={<Watch size={34} />} title="No watches found" description="We couldn't find a match for this combination of filters. Try adjusting your search or exploring the complete collection." action={<button className="btn btn-navy" onClick={clear}>Clear all filters</button>} />}
      </div>
    </div>
    <div className={`filter-drawer-overlay ${mobileFilters ? 'open' : ''}`} onClick={() => setMobileFilters(false)} /><aside className={`mobile-filter-drawer ${mobileFilters ? 'open' : ''}`}><ShopFilters products={products} filters={filters} setFilters={setFilters} customCategories={customCategories} customBrands={customBrands} onClose={() => setMobileFilters(false)} /></aside>
  </>;
}
