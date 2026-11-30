import { ArrowRight, Check, Scale, ShoppingBag, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import { formatPrice } from '../utils/format';
import Breadcrumbs from '../components/Breadcrumbs';
import ProductImage from '../components/ProductImage';
import { Stars } from '../components/ProductCard';
import { EmptyState } from '../components/UI';

export default function Compare() {
  const { compare, products, toggleCompare, addToCart } = useStore();
  const selected = products.filter((product) => compare.includes(product.id));
  if (!selected.length) return <div className="page-shell compare-page"><Breadcrumbs items={[{ label: 'Compare watches' }]} /><EmptyState icon={<Scale size={38} />} title="See the details side by side" description="Choose up to three watches using the compare icon on any product. We’ll line up the details that matter." action={<Link to="/shop" className="btn btn-navy">Choose watches <ArrowRight size={16} /></Link>} /></div>;
  const rows = ['Category', 'Movement', 'Case material', 'Case diameter', 'Water resistance', 'Glass', 'Battery life', 'Display type', 'Warranty'];
  return <div className="page-shell compare-page"><Breadcrumbs items={[{ label: 'Compare watches' }]} /><div className="page-title-row"><div><span className="eyebrow">THE SHORTLIST</span><h1>Compare your watches</h1><p>A closer look at up to three favorites. Details shown only where relevant.</p></div><Link to="/shop" className="text-link">Add another watch <ArrowRight size={15} /></Link></div>
    <div className="comparison-scroll"><table className="comparison-table"><thead><tr><th><span>{selected.length} of 3 selected</span></th>{selected.map((product) => <th key={product.id}><button className="compare-remove" onClick={() => toggleCompare(product.id)} aria-label={`Remove ${product.name}`}><X size={16} /></button><Link to={`/product/${product.id}`}><ProductImage src={product.images[0]} alt={product.name} /><small>{product.brand}</small><h2>{product.name}</h2></Link><Stars rating={product.rating} /><strong>{formatPrice(product.price)}</strong><button className="btn btn-navy" onClick={() => addToCart(product.id)} disabled={!product.stock}><ShoppingBag size={15} />{product.stock ? 'Add to bag' : 'Out of stock'}</button></th>)}</tr></thead><tbody><tr><th>Availability</th>{selected.map((product) => <td key={product.id}>{product.stock ? <span className="compare-stock"><Check size={14} />In stock ({product.stock})</span> : 'Out of stock'}</td>)}</tr>{rows.map((row) => <tr key={row}><th>{row}</th>{selected.map((product) => <td key={product.id}>{row === 'Category' ? product.category : product.specs[row] ?? <span className="not-applicable">Not applicable</span>}</td>)}</tr>)}<tr><th>What’s included</th>{selected.map((product) => <td key={product.id}>Presentation box, care guide and service-warranty card</td>)}</tr></tbody></table></div><p className="comparison-note">Use the × above any watch to remove it. Your comparison is saved in this browser.</p>
  </div>;
}
