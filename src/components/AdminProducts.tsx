import { useMemo, useState } from 'react';
import { Edit3, Plus, RefreshCw, Search, Trash2, UploadCloud } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../context/storeContext';
import { formatPrice } from '../utils/format';
import ProductImage from './ProductImage';
import ProductForm from './ProductForm';
import { ConfirmDialog } from './UI';

export default function AdminProducts() {
  const { products, deleteProduct, pullCatalogFromSellify, syncCatalogWithSellify } = useStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [editing, setEditing] = useState<Product | null>(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [syncing, setSyncing] = useState<'pull' | 'push' | null>(null);
  const filtered = useMemo(() => products.filter((product) => (!query || `${product.name} ${product.brand} ${product.sku}`.toLowerCase().includes(query.toLowerCase())) && (category === 'All' || product.category === category)), [products, query, category]);
  const categories = [...new Set(products.map((product) => product.category))];
  const handlePull = async () => { setSyncing('pull'); try { await pullCatalogFromSellify(); } finally { setSyncing(null); } };
  const handlePush = async () => { setSyncing('push'); try { await syncCatalogWithSellify(); } finally { setSyncing(null); } };
  return <><section className="admin-panel"><div className="admin-section-toolbar"><div><h2>Product management <span>{products.length}</span></h2><p>Add, edit and organize your complete catalog.</p></div><div className="admin-toolbar-actions"><button type="button" className="btn btn-outline" onClick={() => void handlePull()} disabled={syncing !== null}><RefreshCw size={15} />{syncing === 'pull' ? 'Pulling…' : 'Pull from Sellify'}</button><button type="button" className="btn btn-outline" onClick={() => void handlePush()} disabled={syncing !== null}><UploadCloud size={15} />{syncing === 'push' ? 'Syncing…' : 'Push to Sellify'}</button><button className="btn btn-navy" onClick={() => setAdding(true)}><Plus size={16} />Add new product</button></div></div><div className="admin-filters"><div><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, brand or SKU…" /></div><select value={category} onChange={(event) => setCategory(event.target.value)}><option>All</option>{categories.map((item) => <option key={item}>{item}</option>)}</select><span>{filtered.length} results</span></div><div className="admin-table-scroll"><table className="admin-table product-admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>{filtered.map((product) => <tr key={product.id}><td><div className="admin-product-cell"><ProductImage src={product.images[0]} alt={product.name} /><span><strong>{product.name}</strong><small>{product.brand} · {product.sku}</small></span></div></td><td>{product.category}<small className="table-subtext">{product.type}</small></td><td><strong>{formatPrice(product.price)}</strong>{product.originalPrice && <small className="table-subtext">Was {formatPrice(product.originalPrice)}</small>}</td><td><span className={`inventory-pill ${product.stock === 0 ? 'out' : product.stock <= 5 ? 'low' : ''}`}>{product.stock} units</span></td><td><div className="product-flags">{product.featured && <span>Featured</span>}{product.newArrival && <span>New</span>}{product.bestSeller && <span>Best seller</span>}{!product.featured && !product.newArrival && !product.bestSeller && <span>Standard</span>}</div></td><td><div className="table-actions"><button onClick={() => setEditing(product)} aria-label={`Edit ${product.name}`}><Edit3 size={16} /></button><button onClick={() => setDeleting(product)} aria-label={`Delete ${product.name}`}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div>{!filtered.length && <p className="admin-empty-message">No products match your current search.</p>}</section>{(adding || editing) && <ProductForm product={editing} onClose={() => { setAdding(false); setEditing(null); }} />}<ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => deleting && deleteProduct(deleting.id)} title="Delete this product?" message={`${deleting?.name ?? 'This watch'} will be removed from the storefront, carts and wishlists. Existing order records keep their product snapshots.`} confirmLabel="Delete product" /></>;
}
