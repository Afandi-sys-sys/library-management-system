import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { getErrorMessage } from '../api/books.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { setSession } = useAuth();
  const navigate = useNavigate();

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await api.post('/auth/register', form);
      setSession(response.data);
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return <section className="auth-page"><div className="auth-card">
    <p className="eyebrow">JOIN THE COMMUNITY</p><h1>Make room for stories.</h1><p className="auth-intro">Create an account to save books and request a study space.</p>
    <form className="form-stack" onSubmit={handleSubmit}>
      <label>Your name<input name="name" type="text" autoComplete="name" required maxLength={100} value={form.name} onChange={handleChange} /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={handleChange} /></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" required minLength={10} maxLength={72} value={form.password} onChange={handleChange} /><small>Use at least 10 characters.</small></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-button form-submit" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
    </form>
    <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
  </div></section>;
}
