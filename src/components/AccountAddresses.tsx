import { useState, type FormEvent } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import type { Address } from '../types';
import { useStore } from '../context/storeContext';
import { locations } from '../data/bangladesh';
import { EmptyState, Modal } from './UI';

const blank = { label: 'Home', fullName: '', phone: '', division: 'Dhaka', district: '', area: '', address: '' };

export default function AccountAddresses() {
  const { user, updateProfile, notify } = useStore();
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState({ ...blank, fullName: user?.name ?? '', phone: user?.phone ?? '' });
  if (!user) return null;
  const save = (event: FormEvent) => { event.preventDefault(); if (!address.fullName || !address.phone || !address.district || !address.area || address.address.length < 10) { notify('Complete all required address fields.', 'error'); return; } const next: Address = { ...address, id: `address-${Date.now()}` }; updateProfile({ addresses: [next, ...user.addresses] }); setOpen(false); setAddress({ ...blank, fullName: user.name }); notify('Delivery address saved.'); };
  return <><div className="account-section-head"><h2>Saved addresses</h2><button className="btn btn-outline small" onClick={() => setOpen(true)}><Plus size={15} />Add address</button></div>{user.addresses.length ? <div className="address-grid">{user.addresses.map((item) => <article key={item.id}><MapPin size={21} /><span>{item.label}</span><h3>{item.fullName}</h3><p>{item.address}<br />{item.area}, {item.district}<br />{item.division}<br />{item.phone}</p><button onClick={() => updateProfile({ addresses: user.addresses.filter((entry) => entry.id !== item.id) })}><Trash2 size={14} />Remove</button></article>)}</div> : <EmptyState icon={<MapPin size={34} />} title="No saved addresses" description="Add a delivery address for a little less typing at checkout." action={<button className="btn btn-navy" onClick={() => setOpen(true)}>Add your first address</button>} />}
    <Modal open={open} onClose={() => setOpen(false)} title="Add a delivery address"><form className="stack-form address-form" onSubmit={save}><div className="form-grid"><label>Label<input value={address.label} onChange={(event) => setAddress({ ...address, label: event.target.value })} /></label><label>Full name<input value={address.fullName} onChange={(event) => setAddress({ ...address, fullName: event.target.value })} /></label><label>Phone<input value={address.phone} onChange={(event) => setAddress({ ...address, phone: event.target.value })} /></label><label>Division<select value={address.division} onChange={(event) => setAddress({ ...address, division: event.target.value, district: '' })}>{Object.keys(locations).map((item) => <option key={item}>{item}</option>)}</select></label><label>District<select value={address.district} onChange={(event) => setAddress({ ...address, district: event.target.value })}><option value="">Select district</option>{locations[address.division].map((item) => <option key={item}>{item}</option>)}</select></label><label>Area<input value={address.area} onChange={(event) => setAddress({ ...address, area: event.target.value })} /></label></div><label>Full address<textarea rows={3} value={address.address} onChange={(event) => setAddress({ ...address, address: event.target.value })} /></label><button className="btn btn-navy" type="submit">Save address</button></form></Modal></>;
}
