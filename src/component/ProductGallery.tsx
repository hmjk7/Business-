import { useState } from 'react';
import { Expand } from 'lucide-react';
import type { Product } from '../types';
import ProductImage from './ProductImage';
import { Modal } from './UI';

export default function ProductGallery({ product }: { product: Product }) {
  const [image, setImage] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const [expanded, setExpanded] = useState(false);
  return <div className="product-gallery"><div className={`gallery-main ${zoom ? 'zoomed' : ''}`} onMouseEnter={() => setZoom(true)} onMouseLeave={() => setZoom(false)} onMouseMove={(event) => { const rect = event.currentTarget.getBoundingClientRect(); setOrigin(`${(event.clientX - rect.left) / rect.width * 100}% ${(event.clientY - rect.top) / rect.height * 100}%`); }}><ProductImage src={product.images[image]} alt={`${product.name}, view ${image + 1}`} loading="eager" style={{ transformOrigin: origin }} /><button className="gallery-expand" onClick={() => setExpanded(true)} aria-label="Expand product image"><Expand size={18} /></button><span className="zoom-hint">Hover to zoom</span></div><div className="gallery-thumbs">{product.images.map((src, index) => <button key={src} className={image === index ? 'active' : ''} onClick={() => setImage(index)} aria-label={`Show image ${index + 1}`}><ProductImage src={src} alt="" /></button>)}</div><Modal open={expanded} onClose={() => setExpanded(false)} title={`${product.name} — image ${image + 1}`} wide><ProductImage className="gallery-expanded-image" src={product.images[image]} alt={product.name} loading="eager" /></Modal></div>;
}
