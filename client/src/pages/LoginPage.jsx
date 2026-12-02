import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { getErrorMessage } from '../api/books.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from?.pathname || '/';

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await api.post('/auth/login', form);
      setSession(response.data);
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return <section className="auth-page"><div className="auth-card">
    <p className="eyebrow">WELCOME BACK</p><h1>Log in to your shelf.</h1><p className="auth-intro">Sign in to manage your reading list and request a study space.</p>
    <form className="form-stack" onSubmit={handleSubmit}>
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={handleChange} /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={72} value={form.password} onChange={handleChange} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-button form-submit" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</button>
    </form>
    <p className="auth-switch">New to Open Shelf? <Link to="/register">Create an account</Link></p>
  </div></section>;
}
