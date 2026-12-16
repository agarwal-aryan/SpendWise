import { useEffect, useState } from 'react';
import { ArrowRight, KeyRound, LogOut, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api, { getErrorMessage } from '../services/api.js';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [createdAt, setCreatedAt] = useState('');
  const [error, setError] = useState('');
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/users/profile')
      .then(({ data }) => {
        setName(data.user.name);
        setCreatedAt(data.user.createdAt);
      })
      .catch((requestError) => setError(getErrorMessage(requestError)));
  }, []);

  async function saveProfile(event) {
    event.preventDefault();
    setLoadingProfile(true);
    setError('');
    try {
      const { data } = await api.put('/users/profile', { name });
      updateUser(data.user);
      toast('Your profile has been updated.');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoadingProfile(false);
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    setError('');
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/.test(newPassword)) {
      setError('Use at least 8 characters, including uppercase, lowercase, and a number.');
      return;
    }
    setLoadingPassword(true);
    try {
      const { data } = await api.put('/users/change-password', { currentPassword, newPassword });
      toast(data.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoadingPassword(false);
    }
  }

  function signOut() {
    logout();
    navigate('/');
  }

  return (
    <div className="page-stack">
      <section className="page-intro"><div><span className="eyebrow">IT’S YOUR SPACE</span><h1>Account & settings.</h1><p>Your details, just the way you left them.</p></div></section>
      {error && <div className="form-alert">{error}</div>}
      <div className="profile-layout">
        <section className="profile-card panel">
          <div className="profile-card-heading"><span className="profile-large-avatar">{user?.name?.slice(0, 1).toUpperCase() || 'U'}</span><div><span className="eyebrow">YOUR PROFILE</span><h2>{user?.name}</h2><span className="profile-email">{user?.email}</span></div></div>
          <div className="profile-divider" />
          <div className="account-detail"><span><Mail size={17} /></span><div><small>Email address</small><strong>{user?.email}</strong><em>Email address can’t be changed here.</em></div><ShieldCheck size={16} className="verified-mark" /></div>
          <div className="account-detail"><span><UserRound size={17} /></span><div><small>Member since</small><strong>{createdAt ? new Date(createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Your SpendWise journey'}</strong></div></div>
          <button className="button button-danger-quiet signout-button" onClick={signOut}><LogOut size={17} /> Log out of SpendWise</button>
        </section>
        <div className="profile-forms">
          <section className="panel settings-panel"><div className="settings-title"><span className="section-icon"><UserRound size={18} /></span><div><h2>Personal details</h2><p>What should we call you?</p></div></div><form onSubmit={saveProfile}><label className="field">Full name<input value={name} onChange={(event) => setName(event.target.value)} minLength="2" maxLength="80" required /></label><button className="button button-primary" type="submit" disabled={loadingProfile}>{loadingProfile ? 'Saving…' : 'Save changes'} <ArrowRight size={15} /></button></form></section>
          <section className="panel settings-panel"><div className="settings-title"><span className="section-icon section-icon-lavender"><KeyRound size={18} /></span><div><h2>Change your password</h2><p>A fresh password is always a good idea.</p></div></div><form onSubmit={savePassword}><label className="field">Current password<input type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label><label className="field">New password<input type="password" autoComplete="new-password" minLength="8" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /><small className="password-hint">8+ characters, with uppercase, lowercase, and a number.</small></label><button className="button button-primary" type="submit" disabled={loadingPassword}>{loadingPassword ? 'Updating…' : 'Update password'} <ArrowRight size={15} /></button></form></section>
        </div>
      </div>
      <div className="privacy-note"><ShieldCheck size={17} /><span><strong>Your information belongs to you.</strong> Transactions and budgets are private to your account. SpendWise never shows your details to other users.</span></div>
    </div>
  );
}
