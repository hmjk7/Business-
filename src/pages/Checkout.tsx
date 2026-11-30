import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, LockKeyhole, ShoppingBag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import type { CheckoutForm } from '../types';
import { useStore } from '../context/storeContext';
import Breadcrumbs from '../components/Breadcrumbs';
import CheckoutFields from '../components/CheckoutFields';
import CheckoutPayment from '../components/CheckoutPayment';
import CheckoutSummary from '../components/CheckoutSummary';
import { EmptyState } from '../components/UI';

export default function Checkout() {
  const { cart, user, createOrder } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState<CheckoutForm>({
    fullName: user?.name ?? '', phone: user?.phone ?? '', email: user?.email ?? '', division: user?.addresses[0]?.division ?? 'Dhaka', district: user?.addresses[0]?.district ?? '', area: user?.addresses[0]?.area ?? '', address: user?.addresses[0]?.address ?? '',
    payment: 'Cash on Delivery', paymentPhone: user?.phone ?? '', transactionId: '', cardNumber: '', cardExpiry: '', cardCvv: '', notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [terms, setTerms] = useState(false);
  const update = (field: keyof CheckoutForm, value: string) => { setForm((current) => ({ ...current, [field]: value })); setErrors((current) => ({ ...current, [field]: '' })); };
  const validate = () => {
    const next: Record<string, string> = {};
    const phone = /^(?:\+?880|0)1[3-9]\d{8}$/;
    if (form.fullName.trim().length < 2) next.fullName = 'Enter the recipient’s full name.';
    if (!phone.test(form.phone.replace(/[\s-]/g, ''))) next.phone = 'Enter a valid Bangladeshi mobile number.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (!form.district) next.district = 'Select your district.';
    if (form.area.trim().length < 2) next.area = 'Enter your area or locality.';
    if (form.address.trim().length < 10) next.address = 'Add a complete address with house and road details.';
    if (['bKash', 'Nagad', 'Rocket'].includes(form.payment)) {
      if (!phone.test(form.paymentPhone.replace(/[\s-]/g, ''))) next.paymentPhone = 'Enter a valid wallet number.';
      if (form.transactionId.trim().length < 6) next.transactionId = 'Add a sample reference of at least 6 characters.';
    }
    if (form.payment === 'Card Payment') {
      if (form.cardNumber.replace(/\D/g, '').length !== 16) next.cardNumber = 'Use a 16-digit fictional card number.';
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.cardExpiry)) next.cardExpiry = 'Use the MM/YY format.';
      if (!/^\d{3,4}$/.test(form.cardCvv)) next.cardCvv = 'Use 3 or 4 digits.';
      if (form.transactionId.trim().length < 6) next.transactionId = 'Add a fictional demo payment reference.';
    }
    if (!terms) next.terms = 'Please confirm the demonstration and return-policy terms.';
    setErrors(next);
    if (Object.keys(next).length) document.querySelector('.invalid, .terms-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return Object.keys(next).length === 0;
  };
  const submit = (event: FormEvent) => {
    event.preventDefault(); if (!validate()) return;
    const order = createOrder(form); navigate(`/order/${order.id}`, { state: { confirmed: true } });
  };
  if (!cart.length) return <div className="page-shell section"><EmptyState icon={<ShoppingBag size={38} />} title="There’s nothing to check out" description="Add a watch to your bag before heading to checkout." action={<Link to="/shop" className="btn btn-navy">Explore watches</Link>} /></div>;
  return <div className="checkout-page page-shell"><Breadcrumbs items={[{ label: 'Shopping bag', to: '/cart' }, { label: 'Checkout' }]} /><div className="checkout-heading"><div><span className="eyebrow">ALMOST YOURS</span><h1>Secure demo checkout</h1></div><div className="checkout-progress"><span className="done">Bag</span><i /><span className="active">Information</span><i /><span>Confirmation</span></div></div>
    <form onSubmit={submit} noValidate><div className="checkout-layout"><div className="checkout-form"><CheckoutFields form={form} update={update} errors={errors} /><CheckoutPayment form={form} update={update} errors={errors} /><label className={`terms-check ${errors.terms ? 'terms-error' : ''}`}><input type="checkbox" checked={terms} onChange={(event) => { setTerms(event.target.checked); setErrors((current) => ({ ...current, terms: '' })); }} /><span>I understand this is a demonstration order with no live payment, and I agree to the <Link to="/contact#faq">7-day return policy</Link>.</span></label>{errors.terms && <p className="form-error">{errors.terms}</p>}<div className="checkout-submit"><Link to="/cart" className="text-link"><ArrowLeft size={16} />Back to bag</Link><button className="btn btn-navy" type="submit">Place demo order <ArrowRight size={17} /></button></div><p className="checkout-disclaimer"><LockKeyhole size={14} />Creating an order stores its details only in this browser.</p></div><CheckoutSummary form={form} /></div></form>
  </div>;
}
