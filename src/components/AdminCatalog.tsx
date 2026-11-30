import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/storeContext';

function TaxonomyPanel({ kind }: { kind: 'category' | 'brand' }) {
  const { products, customCategories, customBrands, addTaxonomy, removeTaxonomy } = useStore();
  const [name, setName] = useState('');
  const custom = kind === 'category' ? customCategories : customBrands;
  const items = [...new Set([...products.map((product) => kind === 'category' ? product.category : product.brand), ...custom])];
  const add = (event: FormEvent) => { event.preventDefault(); if (name.trim()) addTaxonomy(kind, name); setName(''); };
  return <section className="admin-panel taxonomy-panel"><div className="admin-section-toolbar"><div><h2>{kind === 'category' ? 'Category' : 'Brand'} management <span>{items.length}</span></h2><p>Add custom {kind === 'category' ? 'collections' : 'labels'} for immediate use in product editing.</p></div></div><form className="taxonomy-add" onSubmit={add}><input value={name} onChange={(event) => setName(event.target.value)} placeholder={`New ${kind} name…`} /><button className="btn btn-navy" type="submit"><Plus size={15} />Add {kind}</button></form><div className="taxonomy-list">{items.map((item) => { const count = products.filter((product) => (kind === 'category' ? product.category : product.brand) === item).length; return <div key={item}><span><strong>{item}</strong><small>{count} {count === 1 ? 'product' : 'products'}{custom.includes(item) ? ' · Custom' : ' · In catalog'}</small></span><button onClick={() => removeTaxonomy(kind, item)} aria-label={`Remove ${item}`}><Trash2 size={15} /></button></div>; })}</div></section>;
}

export default function AdminCatalog() {
  return <div className="admin-two-columns"><TaxonomyPanel kind="category" /><TaxonomyPanel kind="brand" /><p className="admin-help-text">Taxonomy entries currently used by a product are protected from deletion. Rename or remove those products first, then remove the unused entry. Custom entries are persisted in this browser.</p></div>;
}
