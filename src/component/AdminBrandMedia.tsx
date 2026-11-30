import { useState, type FormEvent } from 'react';
import { Globe2, ImagePlus, RotateCcw, Save } from 'lucide-react';
import { defaultSettings } from '../data/store';
import { useStore } from '../context/storeContext';

export default function AdminBrandMedia() {
  const { settings, updateSettings, notify } = useStore();
  const [form, setForm] = useState(settings);
  const upload = (kind: 'logoUrl' | 'faviconUrl', file?: File) => {
    if (!file) return;
    if (file.size > 1024 * 1024) { notify('Choose an image smaller than 1 MB for browser storage.', 'error'); return; }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === 'string') setForm((current) => ({ ...current, [kind]: reader.result as string })); };
    reader.readAsDataURL(file);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.brandName.trim() || !form.siteTitle.trim() || !form.faviconUrl.trim()) { notify('Website name, browser title and favicon are required.', 'error'); return; }
    updateSettings({ ...form, brandName: form.brandName.trim(), siteTitle: form.siteTitle.trim(), logoUrl: form.logoUrl.trim(), faviconUrl: form.faviconUrl.trim() }, 'Brand identity saved across the storefront.');
  };
  return <form className="brand-media-layout" onSubmit={submit}><div><section className="admin-panel"><div className="admin-section-toolbar"><div><h2>Brand & media</h2><p>Manage your public identity without changing the underlying store.</p></div><Globe2 size={21} /></div><div className="brand-fields"><label>Website name<input value={form.brandName} onChange={(event) => setForm({ ...form, brandName: event.target.value })} maxLength={32} required /><small>Used in the storefront logo, footer and page titles.</small></label><label>Browser title<input value={form.siteTitle} onChange={(event) => setForm({ ...form, siteTitle: event.target.value })} maxLength={80} required /><small>Shown in the browser tab on the homepage.</small></label><label>Logo image URL <span>(optional)</span><input value={form.logoUrl} onChange={(event) => setForm({ ...form, logoUrl: event.target.value })} placeholder="https://… or upload below" /></label><label className="btn btn-outline small media-upload"><ImagePlus size={16} />Upload logo<input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" onChange={(event) => upload('logoUrl', event.target.files?.[0])} hidden /></label>{form.logoUrl && <button className="media-remove" type="button" onClick={() => setForm({ ...form, logoUrl: '' })}>Remove custom logo and use the TEMPO monogram</button>}<label>Favicon URL<input value={form.faviconUrl} onChange={(event) => setForm({ ...form, faviconUrl: event.target.value })} required /></label><label className="btn btn-outline small media-upload"><ImagePlus size={16} />Upload favicon<input type="file" accept="image/png,image/jpeg,image/svg+xml,image/x-icon" onChange={(event) => upload('faviconUrl', event.target.files?.[0])} hidden /></label></div></section><div className="brand-save-actions"><button className="btn btn-outline" type="button" onClick={() => setForm({ ...form, brandName: defaultSettings.brandName, logoUrl: '', faviconUrl: defaultSettings.faviconUrl, siteTitle: defaultSettings.siteTitle })}><RotateCcw size={15} />Restore default fields</button><button className="btn btn-navy" type="submit"><Save size={16} />Save brand identity</button></div></div><aside className="admin-panel brand-preview-panel"><span className="eyebrow">LIVE PREVIEW BEFORE SAVING</span><h3>Brand assets</h3><div className="brand-logo-preview">{form.logoUrl ? <img src={form.logoUrl} alt="Custom logo preview" /> : <div className="brand-preview-monogram">{form.brandName.trim().charAt(0).toUpperCase() || 'T'}</div>}<strong>{form.brandName || 'Website name'}</strong><small>DHAKA · EST. 2018</small></div><div className="favicon-preview"><img src={form.faviconUrl} alt="Favicon preview" /><div><strong>Browser favicon</strong><span>{form.siteTitle || 'Browser title'}</span></div></div><p>Upload PNG, JPG, SVG or WebP assets up to 1 MB. Images are stored as local demo data; production should use optimized hosted assets.</p></aside></form>;
}
