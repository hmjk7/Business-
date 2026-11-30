import { useState, type FormEvent } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import type { Coupon } from '../types';
import { useStore } from '../context/storeContext';
import { formatPrice } from '../utils/format';
import { ConfirmDialog, Modal } from './UI';

const blank: Coupon = { code: '', type: 'percent', value: 10, minimum: 5000, active: true };
export default function AdminCoupons() {
  const { coupons, saveCoupon, deleteCoupon, notify } = useStore();
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [originalCode, setOriginalCode] = useState('');
  const [deleting, setDeleting] = useState('');
  const open = (coupon?: Coupon) => { setEditing(coupon ? { ...coupon } : { ...blank }); setOriginalCode(coupon?.code ?? ''); };
  const submit = (event: FormEvent) => {
    event.preventDefault(); if (!editing) return;
    if (!/^[A-Z0-9]{4,20}$/.test(editing.code) || editing.value <= 0 || editing.minimum < 0 || (editing.type === 'percent' && editing.value > 100) || coupons.some((coupon) => coupon.code === editing.code && coupon.code !== originalCode)) { notify('Use a unique 4–20 character code and valid values (percentage up to 100).', 'error'); return; }
    if (originalCode && originalCode !== editing.code) deleteCoupon(originalCode);
    saveCoupon({ ...editing, value: Math.round(editing.value), minimum: Math.round(editing.minimum) }); setEditing(null);
  };
  return <><section className="admin-panel"><div className="admin-section-toolbar"><div><h2>Coupons & promotions <span>{coupons.length}</span></h2><p>Manage real demo discounts used by cart and checkout calculations.</p></div><button className="btn btn-navy" onClick={() => open()}><Plus size={16} />Create coupon</button></div><div className="coupon-admin-grid">{coupons.map((coupon) => <article key={coupon.code}><div className="coupon-admin-top"><span className={coupon.active ? 'active' : ''}>{coupon.active ? 'Active' : 'Inactive'}</span><div><button onClick={() => open(coupon)} aria-label={`Edit ${coupon.code}`}><Edit3 size={15} /></button><button onClick={() => setDeleting(coupon.code)} aria-label={`Delete ${coupon.code}`}><Trash2 size={15} /></button></div></div><h3>{coupon.code}</h3><strong>{coupon.type === 'percent' ? `${coupon.value}% off` : `${formatPrice(coupon.value)} off`}</strong><p>Minimum subtotal: {formatPrice(coupon.minimum)}</p><label className="switch-label"><input type="checkbox" checked={coupon.active} onChange={() => saveCoupon({ ...coupon, active: !coupon.active })} /><span>Coupon enabled</span></label></article>)}</div></section><Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={originalCode ? `Edit ${originalCode}` : 'Create a coupon'}>{editing && <form className="stack-form" onSubmit={submit}><label>Coupon code<input value={editing.code} onChange={(event) => setEditing({ ...editing, code: event.target.value.toUpperCase().replace(/\s/g, '') })} placeholder="e.g. EID20" /></label><label>Discount type<select value={editing.type} onChange={(event) => setEditing({ ...editing, type: event.target.value as Coupon['type'] })}><option value="percent">Percentage discount</option><option value="fixed">Fixed BDT discount</option></select></label><label>Discount value<input type="number" min="0" max={editing.type === 'percent' ? 100 : undefined} value={editing.value} onChange={(event) => setEditing({ ...editing, value: Number(event.target.value) })} /></label><label>Minimum subtotal (BDT)<input type="number" min="0" value={editing.minimum} onChange={(event) => setEditing({ ...editing, minimum: Number(event.target.value) })} /></label><label className="switch-label"><input type="checkbox" checked={editing.active} onChange={(event) => setEditing({ ...editing, active: event.target.checked })} /><span>Enable immediately</span></label><button className="btn btn-navy" type="submit">Save coupon</button></form>}</Modal><ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting('')} onConfirm={() => deleteCoupon(deleting)} title="Delete this coupon?" message={`${deleting} will immediately stop working in the cart and checkout.`} confirmLabel="Delete coupon" /></>;
}
