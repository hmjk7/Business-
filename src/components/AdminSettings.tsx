import { useEffect, useState, type FormEvent } from 'react';
import { Clipboard, Link2, RotateCcw, Save } from 'lucide-react';
import { useStore } from '../context/storeContext';
import type { SellifyPublicStatus } from '../lib/sellifyMapper';
import { fetchSellifyStatus } from '../services/sellifyClient';
import { ConfirmDialog } from './UI';

export default function AdminSettings() {
  const { settings, updateSettings, resetDemo, notify } = useStore();
  const [form, setForm] = useState(settings);
  const [resetting, setResetting] = useState(false);
  const [sellifyStatus, setSellifyStatus] = useState<SellifyPublicStatus | null>(null);
  useEffect(() => {
    let active = true;
    void fetchSellifyStatus().then((status) => { if (active && status) setSellifyStatus(status); });
    return () => { active = false; };
  }, []);
  const webhookUrl = typeof window !== 'undefined' ? `${window.location.origin}/api/webhooks/sellify` : '/api/webhooks/sellify';
  const copyWebhookUrl = () => {
    navigator.clipboard?.writeText(webhookUrl);
    notify('Sellify webhook URL copied.');
  };
  const submit = (event: FormEvent) => { event.preventDefault(); updateSettings({ ...form, deliveryInside: Math.max(0, form.deliveryInside), deliveryOutside: Math.max(0, form.deliveryOutside), freeShippingThreshold: Math.max(0, form.freeShippingThreshold) }); };
  return <><form className="settings-layout" onSubmit={submit}><div><section className="admin-panel settings-section"><div className="admin-section-toolbar"><div><h2>Delivery & currency</h2><p>These values directly control storefront and checkout calculations.</p></div></div><div className="form-grid"><label>Currency<input value="Bangladeshi Taka (৳ BDT)" readOnly /></label><label>Delivery region<input value="Bangladesh — all 64 districts" readOnly /></label><label>Inside Dhaka delivery (BDT)<input type="number" min="0" value={form.deliveryInside} onChange={(event) => setForm({ ...form, deliveryInside: Number(event.target.value) })} /></label><label>Outside Dhaka delivery (BDT)<input type="number" min="0" value={form.deliveryOutside} onChange={(event) => setForm({ ...form, deliveryOutside: Number(event.target.value) })} /></label><label className="full-field">Free delivery threshold after discounts (BDT)<input type="number" min="0" value={form.freeShippingThreshold} onChange={(event) => setForm({ ...form, freeShippingThreshold: Number(event.target.value) })} /></label></div></section><section className="admin-panel settings-section"><div className="admin-section-toolbar"><div><h2>Business contact information</h2><p>Replace these realistic demonstration details before a production launch.</p></div></div><label className="admin-wide-field">Business email<input type="email" value={form.contactEmail} onChange={(event) => setForm({ ...form, contactEmail: event.target.value })} /></label><label className="admin-wide-field">Business phone<input value={form.contactPhone} onChange={(event) => setForm({ ...form, contactPhone: event.target.value })} /></label><label className="admin-wide-field">Business address<textarea rows={3} value={form.contactAddress} onChange={(event) => setForm({ ...form, contactAddress: event.target.value })} /></label></section><button className="btn btn-navy" type="submit"><Save size={16} />Save store settings</button></div><aside><section className="admin-panel settings-info"><Link2 size={25} /><h3>Sellify dashboard bridge</h3><p>API keys stay strictly on the server via environment variables. Configure Sellify secrets in server environment settings and point Sellify’s Outbound Product Push URL here:</p><div className="sellify-webhook-copy"><code>{webhookUrl}</code><button type="button" onClick={copyWebhookUrl} aria-label="Copy Sellify webhook URL"><Clipboard size={14} /></button></div><ul><li>Base URL: {sellifyStatus?.hasBaseUrl ? 'Configured' : 'Set SELLIFY_BASE_URL'}</li><li>Storefront key: {sellifyStatus?.hasPublicKey ? 'Configured' : 'Set SELLIFY_PUBLIC_KEY'}</li><li>Admin secret: {sellifyStatus?.hasSecretKey ? 'Configured' : 'Set SELLIFY_SECRET_KEY'}</li><li>Webhook secret: {sellifyStatus?.hasWebhookSecret ? 'Configured' : 'Set SELLIFY_WEBHOOK_SECRET'}</li></ul></section><section className="admin-panel reset-section"><RotateCcw size={22} /><h3>Reset demonstration data</h3><p>Restore the original products, orders, coupons and settings. This also clears your local bag, wishlist and account session.</p><button className="btn btn-outline" type="button" onClick={() => setResetting(true)}>Reset all demo data</button></section></aside></form><ConfirmDialog open={resetting} onClose={() => setResetting(false)} onConfirm={resetDemo} title="Reset the entire demonstration?" message="All local catalog edits, demo orders, customer details and saved settings will be replaced with the original sample data." confirmLabel="Reset everything" /></>;
}
