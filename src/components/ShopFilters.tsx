import { ChevronDown, X } from 'lucide-react';
import type { Product } from '../types';

export interface ShopFilterState {
  search: string; category: string; brands: string[]; genders: string[]; colors: string[];
  types: string[]; minPrice: number; maxPrice: number; inStock: boolean; minRating: number;
}

export const emptyFilters: ShopFilterState = { search: '', category: 'All', brands: [], genders: [], colors: [], types: [], minPrice: 0, maxPrice: 100000, inStock: false, minRating: 0 };

export default function ShopFilters({ products, filters, setFilters, customCategories, customBrands, onClose }: {
  products: Product[]; filters: ShopFilterState; setFilters: (filters: ShopFilterState) => void;
  customCategories: string[]; customBrands: string[]; onClose?: () => void;
}) {
  const brands = [...new Set([...products.map((product) => product.brand), ...customBrands])].sort();
  const colors = [...new Set(products.flatMap((product) => product.colors.map((color) => color.name)))].sort();
  const types = [...new Set(products.map((product) => product.type))].sort();
  const categories = ['All', ...new Set([...products.map((product) => product.category), ...customCategories])];
  const toggle = (key: 'brands' | 'genders' | 'colors' | 'types', value: string) => setFilters({ ...filters, [key]: filters[key].includes(value) ? filters[key].filter((item) => item !== value) : [...filters[key], value] });
  return <div className="filters-panel"><div className="mobile-filter-head"><h2>Filters</h2><button className="icon-btn" onClick={onClose} aria-label="Close filters"><X /></button></div>
    <div className="filter-heading"><span>REFINE BY</span><button onClick={() => setFilters(emptyFilters)}>Clear all</button></div>
    <details className="filter-group" open><summary>Collection <ChevronDown size={16} /></summary><div className="filter-options category-options">{categories.map((category) => <label key={category} className={filters.category === category ? 'selected' : ''}><input type="radio" name="category" checked={filters.category === category} onChange={() => setFilters({ ...filters, category })} /><span>{category === 'All' ? 'All watches' : `${category} watches`}</span><small>{category === 'All' ? products.length : products.filter((product) => product.category === category).length}</small></label>)}</div></details>
    <details className="filter-group" open><summary>Price range <ChevronDown size={16} /></summary><div className="price-filter"><input type="range" min="0" max="100000" step="1000" value={filters.maxPrice} onChange={(event) => setFilters({ ...filters, maxPrice: Number(event.target.value) })} aria-label="Maximum price" /><div><label>Min<input type="number" min="0" value={filters.minPrice} onChange={(event) => setFilters({ ...filters, minPrice: Number(event.target.value) })} /></label><span>—</span><label>Max<input type="number" min="0" value={filters.maxPrice} onChange={(event) => setFilters({ ...filters, maxPrice: Number(event.target.value) })} /></label></div></div></details>
    <details className="filter-group" open><summary>Brand <ChevronDown size={16} /></summary><div className="filter-options">{brands.map((brand) => <label key={brand}><input type="checkbox" checked={filters.brands.includes(brand)} onChange={() => toggle('brands', brand)} /><span>{brand}</span><small>{products.filter((product) => product.brand === brand).length}</small></label>)}</div></details>
    <details className="filter-group"><summary>For whom <ChevronDown size={16} /></summary><div className="filter-options">{['Men', 'Women', 'Unisex', 'Kids'].map((gender) => <label key={gender}><input type="checkbox" checked={filters.genders.includes(gender)} onChange={() => toggle('genders', gender)} /><span>{gender}</span></label>)}</div></details>
    <details className="filter-group"><summary>Watch type <ChevronDown size={16} /></summary><div className="filter-options">{types.map((type) => <label key={type}><input type="checkbox" checked={filters.types.includes(type)} onChange={() => toggle('types', type)} /><span>{type}</span></label>)}</div></details>
    <details className="filter-group"><summary>Colour <ChevronDown size={16} /></summary><div className="filter-options colour-options">{colors.map((color) => <label key={color}><input type="checkbox" checked={filters.colors.includes(color)} onChange={() => toggle('colors', color)} /><span>{color}</span></label>)}</div></details>
    <details className="filter-group" open><summary>Rating <ChevronDown size={16} /></summary><div className="filter-options">{[4.8, 4.5, 4, 0].map((rating) => <label key={rating}><input type="radio" name="rating" checked={filters.minRating === rating} onChange={() => setFilters({ ...filters, minRating: rating })} /><span>{rating ? `${rating} & above` : 'Any rating'}</span></label>)}</div></details>
    <label className="availability-toggle"><input type="checkbox" checked={filters.inStock} onChange={(event) => setFilters({ ...filters, inStock: event.target.checked })} /><span>In-stock watches only</span></label>
    {onClose && <button className="btn btn-navy apply-filters" onClick={onClose}>Show results</button>}
  </div>;
}
