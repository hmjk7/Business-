import { useState, type FormEvent } from 'react';
import { ShieldCheck, UserRound } from 'lucide-react';
import { useStore } from '../context/storeContext';

export default function AccountProfile() {
  const { user, updateProfile, notify } = useStore();
  const [profile, setProfile] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '' });
  const save = (event: FormEvent) => { event.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(profile.email) || profile.name.trim().length < 2) { notify('Please enter a valid name and email.', 'error'); return; } updateProfile(profile); notify('Profile details saved.'); };
  return <><div className="account-section-head"><h2>Profile details</h2><UserRound size={21} /></div><form className="profile-form" onSubmit={save}><label>Full name<input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label><label>Email address<input type="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} /></label><label>Phone number<input value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} placeholder="01XXXXXXXXX" /></label><button className="btn btn-navy" type="submit">Save changes</button></form><div className="profile-security"><ShieldCheck size={19} /><p><strong>Demo profile</strong>These details persist only in your browser. No password or payment information is stored.</p></div></>;
}
