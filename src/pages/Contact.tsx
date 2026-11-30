import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Clock3, Camera, Globe2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/storeContext';
import Breadcrumbs from '../components/Breadcrumbs';
import ContactFaq from '../components/ContactFaq';
import { syncContactMessage } from '../services/firebaseStore';
import { readStorage, writeStorage } from '../utils/storage';

export default function Contact() {
  const { settings } = useStore();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: 'Choosing a watch', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault(); const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = 'Tell us your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email.';
    if (form.phone && !/^(?:\+?880|0)1[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, ''))) next.phone = 'Use a valid Bangladeshi mobile number.';
    if (form.message.trim().length < 15) next.message = 'Please add a little more detail (at least 15 characters).';
    setErrors(next); if (Object.keys(next).length) return;
    const entry = { ...form, createdAt: new Date().toISOString() };
    writeStorage('tempo-contact-messages', [...readStorage<unknown[]>('tempo-contact-messages', []), { ...entry, demo: true }]);
    void syncContactMessage(entry);
    setSent(true); setForm({ name: '', email: '', phone: '', subject: 'Choosing a watch', message: '' });
  };
  return <><div className="contact-heading page-shell"><Breadcrumbs items={[{ label: 'Contact' }]} /><span className="eyebrow">CLIENT CARE, THE PERSONAL WAY</span><h1>Let’s talk watches.</h1><p>Choosing between two pieces? Planning a gift? Looking for order support? We’re here to make it easier.</p></div><div className="contact-layout page-shell"><section className="contact-form-section"><span className="eyebrow">SEND US A NOTE</span><h2>How can we help?</h2>{sent && <div className="contact-success"><CheckCircle2 size={22} /><div><strong>Your message has been sent.</strong><p>Thank you for writing to TEMPO. Our client-care team has received your inquiry and will reply within one business day.</p></div></div>}<form className="contact-form" onSubmit={submit} noValidate><div className="form-grid"><label>Full name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={errors.name ? 'invalid' : ''} placeholder="Your name" />{errors.name && <small>{errors.name}</small>}</label><label>Email address<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={errors.email ? 'invalid' : ''} placeholder="you@example.com" />{errors.email && <small>{errors.email}</small>}</label><label>Phone <span>(optional)</span><input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={errors.phone ? 'invalid' : ''} placeholder="01XXXXXXXXX" />{errors.phone && <small>{errors.phone}</small>}</label><label>What can we help with?<select value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })}><option>Choosing a watch</option><option>Order & delivery support</option><option>Returns & exchanges</option><option>Warranty & servicing</option><option>Gift & private appointments</option><option>Feedback</option></select></label><label className="full-field">Your message<textarea rows={6} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className={errors.message ? 'invalid' : ''} placeholder="Share any product names, order details or questions that will help us understand." />{errors.message && <small>{errors.message}</small>}</label></div><button className="btn btn-navy" type="submit">Send message <ArrowRight size={16} /></button></form></section>
      <aside className="contact-details"><span className="eyebrow gold">TEMPO DHAKA</span><h2>A little help,<br />whenever you need it.</h2><p>Our fictional client-care team and address below are realistic placeholders for this demonstration.</p><a href={`mailto:${settings.contactEmail}`}><Mail size={20} /><span><small>EMAIL US</small><strong>{settings.contactEmail}</strong><em>For product and order questions</em></span></a><a href={`tel:${settings.contactPhone}`}><Phone size={20} /><span><small>CALL US</small><strong>{settings.contactPhone}</strong><em>Sat–Thu, 10am–7pm</em></span></a><div><MapPin size={20} /><span><small>VISIT BY APPOINTMENT</small><strong>{settings.contactAddress}</strong><em>Private viewings available</em></span></div><div><Clock3 size={20} /><span><small>RESPONSE TIME</small><strong>Within one business day</strong><em>Saturday to Thursday</em></span></div><div className="contact-socials"><a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><Camera size={18} /></a><a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><Globe2 size={18} /></a><a href={`mailto:${settings.contactEmail}`} aria-label="Email"><MessageCircle size={18} /></a></div></aside></div><ContactFaq /></>;
}
