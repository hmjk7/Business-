import { useState, type FormEvent } from 'react';
import { KeyRound, Save, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/storeContext';

export default function AdminSecurity() {
  const { adminEmail, updateAdminCredentials } = useStore();
  const [email, setEmail] = useState(adminEmail);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault(); setError(''); setMessage('');
    if (newPassword !== confirmation) { setError('New password and confirmation do not match.'); return; }
    const result = updateAdminCredentials(currentPassword, email, newPassword);
    if (!result.ok) { setError(result.message); return; }
    setEmail(email.trim().toLowerCase()); setCurrentPassword(''); setNewPassword(''); setConfirmation('');
    setMessage('Credentials updated. The previous email/password pair has been removed for administrator sign-in.');
  };
  return <div className="security-layout"><section className="admin-panel"><div className="admin-section-toolbar"><div><h2>Security & credentials</h2><p>Replace the administrator email and password used by the dedicated /admin sign-in.</p></div><ShieldCheck size={22} /></div><form className="stack-form security-form" onSubmit={submit}><label>New administrator email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Current password<input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} placeholder="Required to authorize this change" required /></label><div className="form-grid"><label>New password<input type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="At least 8 characters" required /></label><label>Confirm new password<input type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required /></label></div>{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message}</p>}<button className="btn btn-navy" type="submit"><Save size={16} />Replace admin credentials</button></form></section><aside className="admin-panel security-note"><KeyRound size={25} /><h3>What happens after saving?</h3><ul><li>Your current password is verified before any change.</li><li>The old credential pair is replaced, not retained as a backup login.</li><li>Your active administrator session stays open with the new email.</li><li>Only the new pair works after the next sign-out.</li></ul><p><strong>Demonstration boundary:</strong> credentials are stored in this browser for local preview. Do not reuse a real password. Production authentication must use server-side password hashing, secure sessions, rate limiting and authorization checks.</p></aside></div>;
}
