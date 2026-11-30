import { useEffect, useState, type FormEvent } from 'react';
import { Eye, ImagePlus, RotateCcw, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroCoverImage from '../assets/images/hero_watch_cover_1796025527853.jpg';
import { useStore } from '../context/storeContext';
import ProductImage from './ProductImage';

export default function AdminContent() {
  const { settings, products, updateSettings, notify } = useStore();
  const [form, setForm] = useState(settings);
  useEffect(() => { setForm(settings); }, [settings]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    updateSettings({ ...form, heroImageUrl: form.heroImageUrl.trim() });
  };

  const uploadHeroImage = (file?: File) => {
    if (!file) return;
    if (file.size > 1024 * 1024) {
      notify('Please choose an image smaller than 1 MB for local demo storage.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((current) => ({ ...current, heroImageUrl: String(reader.result ?? '') }));
    reader.readAsDataURL(file);
  };

  const heroProduct = products.find((product) => product.id === form.heroProductId) ?? products[0];
  const heroCoverPreview = form.heroImageUrl.trim() || heroCoverImage;
  const selected = products.find((product) => product.id === form.collectionProductId);

  return <form className="admin-content-form" onSubmit={submit}>
    <section className="admin-panel">
      <div className="admin-section-toolbar">
        <div><h2>Announcement bar</h2><p>Update the promotional message shown above the storefront navigation.</p></div>
        <Save size={20} />
      </div>
      <label className="admin-wide-field">
        Promotional announcement
        <input value={form.announcement} onChange={(event) => setForm({ ...form, announcement: event.target.value })} maxLength={110} />
        <small>{form.announcement.length}/110 characters</small>
      </label>
    </section>

    <section className="admin-panel">
      <div className="admin-section-toolbar">
        <div><h2>Homepage hero banner</h2><p>Manage the top full-cover banner background, spotlight timepiece, and editorial message.</p></div>
        <Link to="/" className="text-link"><Eye size={15} />Preview storefront</Link>
      </div>
      <div className="admin-content-fields">
        <div>
          <label>Eyebrow<input value={form.heroEyebrow} onChange={(event) => setForm({ ...form, heroEyebrow: event.target.value })} /></label>
          <label>Headline<textarea rows={2} value={form.heroTitle} onChange={(event) => setForm({ ...form, heroTitle: event.target.value })} /><small>Use a line break to separate the headline’s editorial lines.</small></label>
          <label>Supporting description<textarea rows={3} value={form.heroDescription} onChange={(event) => setForm({ ...form, heroDescription: event.target.value })} /></label>
          <label>
            Hero spotlight timepiece
            <select value={form.heroProductId} onChange={(event) => setForm({ ...form, heroProductId: event.target.value })}>
              {products.map((product) => <option value={product.id} key={product.id}>{product.name}</option>)}
            </select>
            <small>Controls the featured watch card on the right side of the hero banner.</small>
          </label>
          <label>
            Hero cover background image URL
            <input
              value={form.heroImageUrl}
              onChange={(event) => setForm({ ...form, heroImageUrl: event.target.value })}
              placeholder="Leave blank for default dark studio cover, or paste image URL"
            />
          </label>
          <div className="hero-media-actions">
            <label className="btn btn-outline small media-upload">
              <ImagePlus size={15} />Upload cover image
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => uploadHeroImage(event.target.files?.[0])} hidden />
            </label>
            {heroProduct && (
              <button
                type="button"
                className="btn btn-outline small"
                onClick={() => setForm({ ...form, heroImageUrl: heroProduct.images[0] })}
              >
                Use spotlight watch image
              </button>
            )}
            {form.heroImageUrl && (
              <button
                type="button"
                className="media-remove"
                onClick={() => setForm({ ...form, heroImageUrl: '' })}
              >
                <RotateCcw size={12} /> Restore studio cover
              </button>
            )}
          </div>
        </div>
        <div className="hero-content-preview has-backdrop">
          <img src={heroCoverPreview} alt="Hero cover preview" className="hero-preview-backdrop" />
          <div className="hero-preview-scrim" aria-hidden="true" />
          <div className="hero-preview-inner">
            <div>
              <span>{form.heroEyebrow}</span>
              <h3>{form.heroTitle}</h3>
              <p>{form.heroDescription}</p>
              <b>SHOP COLLECTION →</b>
            </div>
            {heroProduct && (
              <div className="hero-preview-spotlight">
                <ProductImage src={heroProduct.images[0]} alt={heroProduct.name} />
                <div>
                  <small>SPOTLIGHT</small>
                  <strong>{heroProduct.name}</strong>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>

    <section className="admin-panel">
      <div className="admin-section-toolbar">
        <div><h2>Exclusive collection banner</h2><p>Select the featured watch and copy for the Men’s & Women’s collection section below Bestsellers.</p></div>
      </div>
      <div className="admin-content-fields">
        <div>
          <label>Featured product<select value={form.collectionProductId} onChange={(event) => setForm({ ...form, collectionProductId: event.target.value })}>{products.map((product) => <option value={product.id} key={product.id}>{product.name}</option>)}</select></label>
          <label>Eyebrow<input value={form.collectionEyebrow} onChange={(event) => setForm({ ...form, collectionEyebrow: event.target.value })} /></label>
          <label>Banner title<textarea rows={2} value={form.collectionTitle} onChange={(event) => setForm({ ...form, collectionTitle: event.target.value })} /></label>
          <label>Description<textarea rows={3} value={form.collectionDescription} onChange={(event) => setForm({ ...form, collectionDescription: event.target.value })} /></label>
        </div>
        {selected && <ProductImage src={selected.images[0]} alt={selected.name} />}
      </div>
    </section>

    <div className="admin-sticky-save">
      <span>Changes are applied immediately after saving.</span>
      <button className="btn btn-navy" type="submit"><Save size={16} />Save homepage content</button>
    </div>
  </form>;
}
