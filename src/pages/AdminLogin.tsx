import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import { Brand } from '../components/Header';

export default function AdminLogin() {
  const { login, adminEmail, adminIsDefault, settings } = useStore();
  const [email, setEmail] = useState(adminEmail);
  const [password, setPassword] = useState(adminIsDefault ? 'tempo2026' : '');
  const [error, setError] = useState('');
  const submit = (event: FormEvent) => { event.preventDefault(); const result = login(email, password, undefined, 'admin'); if (!result.ok) setError(result.message); else setError(''); };
  return <main className="admin-login"><Link to="/" className="admin-login-brand"><Brand light /></Link><div className="admin-login-art"><span className="eyebrow gold">{settings.brandName} MANAGEMENT</span><h1>Run the store.<br />Refine every detail.</h1><p>Products, orders, customers and content—thoughtfully organized in one workspace.</p></div><section className="admin-login-card"><ShieldCheck size={30} /><span className="eyebrow">AUTHORIZED DEMO ACCESS</span><h2>Administrator sign in</h2><p>This role gate is for demonstration only. It does not replace server-side authentication or authorization.</p><form className="stack-form" onSubmit={submit}><label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>{error && <p className="form-error">{error}</p>}<button className="btn btn-navy" type="submit">Enter dashboard <ArrowRight size={16} /></button></form><div className="admin-credentials"><LockKeyhole size={17} /><div><strong>Demo credentials are prefilled</strong><span>{adminEmail}</span><span>{adminIsDefault ? 'tempo2026' : 'Use the password configured in Security'}</span></div></div><Link to="/" className="text-link"><ArrowLeft size={15} />Back to storefront</Link></section></main>;
}
