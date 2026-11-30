import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/storeContext';
import Breadcrumbs from '../components/Breadcrumbs';

export default function AccountAuth() {
  const { login, adminEmail } = useStore();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('customer@tempo.demo');
  const [password, setPassword] = useState('demo123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault(); setError('');
    if (mode === 'forgot') {
      if (!/^\S+@\S+\.\S+$/.test(email)) { setError('Enter a valid email address.'); return; }
      setMessage('Demo reset complete. No email was sent because there is no authentication server. Sign in with any password of 6 or more characters.'); return;
    }
    if (mode === 'signup' && name.trim().length < 2) { setError('Enter your full name.'); return; }
    if (email.trim().toLowerCase() === adminEmail.toLowerCase()) { setError('Administrator access is only available through the dedicated /admin page.'); return; }
    const result = login(email, password, mode === 'signup' ? name : undefined);
    if (!result.ok) { setError(result.message); return; }
  };
  return <div className="account-auth page-shell"><Breadcrumbs items={[{ label: 'Account' }]} /><div className="auth-layout"><section className="auth-story"><span className="eyebrow gold">YOUR TEMPO</span><h1>A more personal<br />way to keep time.</h1><p>Save your favorites, follow your orders and keep delivery details close at hand.</p><div><span>01</span>Track every order</div><div><span>02</span>Curate your wishlist</div><div><span>03</span>Enjoy a faster checkout</div><small>LOCAL DEMONSTRATION · DATA STAYS IN THIS BROWSER</small></section><section className="auth-card"><div className="auth-icon"><UserRound size={25} /></div><h2>{mode === 'login' ? 'Welcome back' : mode === 'signup' ? 'Create your account' : 'Reset demo access'}</h2><p>{mode === 'login' ? 'Sign in to continue to your personal space.' : mode === 'signup' ? 'A few details and your TEMPO account is ready.' : 'Enter your account email to preview the reset flow.'}</p>
      {mode !== 'forgot' && <div className="auth-tabs"><button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); setMessage(''); }}>Sign in</button><button className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setError(''); setMessage(''); }}>Create account</button></div>}
      <form onSubmit={submit} className="stack-form">{mode === 'signup' && <label>Full name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your full name" /></label>}<label>Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>{mode !== 'forgot' && <label>Password<div className="password-input"><input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>}{error && <p className="form-error">{error}</p>}{message && <p className="form-success">{message}</p>}<button type="submit" className="btn btn-navy">{mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create demo account' : 'Preview reset'}<ArrowRight size={16} /></button>{mode === 'login' && <button type="button" className="forgot-link" onClick={() => setMode('forgot')}>Forgot password?</button>}{mode === 'forgot' && <button type="button" className="forgot-link" onClick={() => setMode('login')}>Back to sign in</button>}</form>
      <div className="demo-access"><UserRound size={16} /><div><strong>Customer demonstration access</strong><p>Customer details are prefilled. Passwords are not authenticated or stored.</p></div></div><p className="auth-terms">By continuing, you agree to this demonstration’s local data use. Read our <Link to="/contact#faq">customer care policies</Link>.</p></section></div></div>;
}
