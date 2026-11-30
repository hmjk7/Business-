import { useState, type FormEvent } from 'react';
import { ImagePlus } from 'lucide-react';
import type { Product, WatchCategory } from '../types';
import { useStore } from '../context/storeContext';
import { analogSpecs, colorMap } from '../data/productCore';
import { Modal } from './UI';
import ProductImage from './ProductImage';

export default function ProductForm({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { saveProduct, products, customCategories, customBrands } = useStore();
  const [form, setForm] = useState<Product>(() => product ?? ({
    id: `p${Date.now()}`, name: '', brand: '', category: 'Classic', type: 'Analog', gender: 'Unisex', price: 0,
    description: '', images: ['/images/watch-01.jpg'], colors: [{ name: 'Black', hex: '#191919' }], straps: ['Leather'], stock: 10,
    sku: `TMP-NEW-${String(products.length + 1).padStart(3, '0')}`, rating: 0, reviewCount: 0, featured: false,
    newArrival: true, bestSeller: false, createdAt: new Date().toISOString(), popularity: 50, specs: analogSpecs,
    features: ['Quality checked before dispatch', 'Presentation box included'], reviews: [],
  }));
  const [colors, setColors] = useState(form.colors.map((color) => color.name).join(', '));
  const [straps, setStraps] = useState(form.straps.join(', '));
  const [specs, setSpecs] = useState(Object.entries(form.specs).map(([key, value]) => `${key}: ${value}`).join('\n'));
  const [error, setError] = useState('');
  const update = (key: keyof Product, value: unknown) => setForm((current) => ({ ...current, [key]: value }));
  const upload = (file?: File) => {
    if (!file) return; if (file.size > 2097152) { setError('Choose an image smaller than 2 MB for browser storage.'); return; }
    const reader = new FileReader(); reader.onload = () => { if (typeof reader.result === 'string') update('images', [reader.result, ...form.images.slice(1)]); }; reader.readAsDataURL(file);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (form.name.trim().length < 2 || !form.brand.trim() || form.price <= 0 || form.stock < 0 || form.description.trim().length < 10) { setError('Add a name, brand, positive price, valid stock and useful description.'); return; }
    if (form.originalPrice && form.originalPrice < form.price) { setError('Original price cannot be lower than selling price.'); return; }
    if (!colors.trim() || !straps.trim()) { setError('Add at least one color and strap option.'); return; }
    const parsedSpecs = Object.fromEntries(specs.split('\n').map((line) => { const split = line.indexOf(':'); return split > 0 ? [line.slice(0, split).trim(), line.slice(split + 1).trim()] : null; }).filter((line): line is [string, string] => Boolean(line)));
    saveProduct({ ...form, name: form.name.trim(), brand: form.brand.trim(), colors: colors.split(',').map((name) => name.trim()).filter(Boolean).map((name) => ({ name, hex: form.colors.find((color) => color.name === name)?.hex ?? colorMap[name] ?? '#777777' })), straps: straps.split(',').map((item) => item.trim()).filter(Boolean), specs: parsedSpecs }); onClose();
  };
  const categories = [...new Set([...products.map((item) => item.category), ...customCategories])];
  const brands = [...new Set([...products.map((item) => item.brand), ...customBrands])];
  return <Modal open onClose={onClose} title={product ? `Edit ${product.name}` : 'Add a new product'} wide><form className="admin-product-form" onSubmit={submit}><div className="product-form-image"><ProductImage src={form.images[0]} alt="Product preview" /><label className="btn btn-outline small"><ImagePlus size={16} />Upload image<input type="file" accept="image/*" onChange={(event) => upload(event.target.files?.[0])} hidden /></label><span>JPG, PNG or WebP · max 2 MB</span><label>Image URL<input value={form.images[0]} onChange={(event) => update('images', [event.target.value, ...form.images.slice(1)])} /></label></div><div className="product-form-fields"><div className="form-grid"><label>Product name<input value={form.name} onChange={(event) => update('name', event.target.value)} /></label><label>SKU<input value={form.sku} onChange={(event) => update('sku', event.target.value)} /></label><label>Brand<input list="brands" value={form.brand} onChange={(event) => update('brand', event.target.value)} /><datalist id="brands">{brands.map((brand) => <option key={brand}>{brand}</option>)}</datalist></label><label>Category<select value={form.category} onChange={(event) => update('category', event.target.value as WatchCategory)}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label>Watch type<select value={form.type} onChange={(event) => update('type', event.target.value)}>{['Analog', 'Automatic', 'Mechanical', 'Chronograph', 'Smartwatch', 'Digital'].map((type) => <option key={type}>{type}</option>)}</select></label><label>Gender<select value={form.gender} onChange={(event) => update('gender', event.target.value)}>{['Men', 'Women', 'Unisex', 'Kids'].map((gender) => <option key={gender}>{gender}</option>)}</select></label><label>Selling price (BDT)<input type="number" min="0" value={form.price} onChange={(event) => update('price', Number(event.target.value))} /></label><label>Original price (optional)<input type="number" min="0" value={form.originalPrice ?? ''} onChange={(event) => update('originalPrice', event.target.value ? Number(event.target.value) : undefined)} /></label><label>Stock quantity<input type="number" min="0" value={form.stock} onChange={(event) => update('stock', Number(event.target.value))} /></label><label>Popularity (0–100)<input type="number" min="0" max="100" value={form.popularity} onChange={(event) => update('popularity', Number(event.target.value))} /></label><label className="full-field">Description<textarea rows={3} value={form.description} onChange={(event) => update('description', event.target.value)} /></label><label className="full-field">Colors (comma separated)<input value={colors} onChange={(event) => setColors(event.target.value)} /></label><label className="full-field">Strap / size options<input value={straps} onChange={(event) => setStraps(event.target.value)} /></label><label className="full-field">Specifications (one “Label: value” per line)<textarea rows={6} value={specs} onChange={(event) => setSpecs(event.target.value)} /></label></div><div className="product-toggle-grid"><label><input type="checkbox" checked={form.featured} onChange={(event) => update('featured', event.target.checked)} /><span><strong>Featured</strong><small>Show on homepage</small></span></label><label><input type="checkbox" checked={form.newArrival} onChange={(event) => update('newArrival', event.target.checked)} /><span><strong>New arrival</strong><small>Display new badge</small></span></label><label><input type="checkbox" checked={form.bestSeller} onChange={(event) => update('bestSeller', event.target.checked)} /><span><strong>Best seller</strong><small>Include in popular edits</small></span></label></div>{error && <p className="form-error">{error}</p>}<div className="modal-actions"><button className="btn btn-outline" type="button" onClick={onClose}>Cancel</button><button className="btn btn-navy" type="submit">{product ? 'Save changes' : 'Add product'}</button></div></div></form></Modal>;
}
