import { useState } from 'react';
import { ArrowLeft, ArrowRight, BarChart3, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setSession } = useAuth();
  const navigate = useNavigate();

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (isRegister && form.password !== form.confirmPassword) {
      setError('Those passwords don’t match. Please try again.');
      return;
    }
    if (isRegister && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/.test(form.password)) {
      setError('Use at least 8 characters, including an uppercase letter, a lowercase letter, and a number.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post(`/auth/${isRegister ? 'register' : 'login'}`, {
        ...(isRegister ? { name: form.name } : {}),
        email: form.email,
        password: form.password,
      });
      setSession(data);
      navigate('/app', { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-story">
        <Link className="brand auth-brand" to="/"><span className="brand-mark"><BarChart3 size={21} /></span><span>spend<span className="brand-light">wise</span></span></Link>
        <Link className="back-link" to="/"><ArrowLeft size={15} /> Back to home</Link>
        <div className="auth-story-copy"><span className="auth-quote-mark">“</span><h2>It’s not about having more. It’s about feeling good with what you have.</h2><p>A clearer relationship with your money starts with one small step.</p></div>
        <div className="auth-story-foot"><ShieldCheck size={17} /> Your financial details stay private and secure.</div>
      </div>
      <main className="auth-main">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand"><Link className="brand" to="/"><span className="brand-mark"><BarChart3 size={19} /></span><span>spend<span className="brand-light">wise</span></span></Link></div>
          <span className="eyebrow">{isRegister ? 'A FRESH START' : 'WELCOME BACK'}</span>
          <h1>{isRegister ? 'Let’s get you started.' : 'Good to see you again.'}</h1>
          <p className="auth-subtitle">{isRegister ? 'Create your free account and get a little more clarity.' : 'Pick up right where you left off.'}</p>
          {error && <div className="form-alert" role="alert">{error}</div>}
          <form className="auth-form" onSubmit={submit}>
            {isRegister && <label className="field">Your name<input autoComplete="name" value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="How should we call you?" minLength="2" maxLength="80" required /></label>}
            <label className="field">Email address<input type="email" autoComplete="email" value={form.email} onChange={(event) => update('email', event.target.value)} placeholder="you@example.com" required /></label>
            <label className="field">Password<div className="password-wrap"><input type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} value={form.password} onChange={(event) => update('password', event.target.value)} placeholder={isRegister ? 'At least 8 characters' : 'Your password'} minLength={isRegister ? 8 : undefined} required /><button type="button" className="password-toggle" onClick={() => setShowPassword((show) => !show)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            {isRegister && <><label className="field">Confirm password<input type="password" autoComplete="new-password" value={form.confirmPassword} onChange={(event) => update('confirmPassword', event.target.value)} placeholder="Type your password again" required /></label><small className="password-hint">Use 8+ characters with uppercase, lowercase, and a number.</small></>}
            <button type="submit" className="button button-primary button-full" disabled={loading}>{loading ? 'One moment…' : isRegister ? 'Create my account' : 'Log in'} {!loading && <ArrowRight size={17} />}</button>
          </form>
          <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to SpendWise?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Log in' : 'Create a free account'}</Link></p>
          <p className="auth-legal"><ShieldCheck size={14} /> Your information is private to your account.</p>
        </div>
      </main>
    </div>
  );
}
