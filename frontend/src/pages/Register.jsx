import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { userApi } from '../api/services.js';
import { errorMessage } from '../api/client.js';
import { Alert } from '../components/ui.jsx';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError(''); setOk('');
    if (!form.name.trim()) return setError('Name is required');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email');
    if (!form.password) return setError('Password is required');
    setBusy(true);
    try {
      const res = await userApi.register(form);        // POST /api/users/register
      setOk(`${res.message} (id ${res.data?.id}). Redirecting to login…`);
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(errorMessage(err));
    } finally { setBusy(false); }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={onSubmit}>
        <div className="brand big">Recurring<span>Flex</span></div>
        <h1>Create account</h1>
        <Alert>{error}</Alert>
        <Alert type="success">{ok}</Alert>
        <label>Name<input value={form.name} onChange={set('name')} autoFocus /></label>
        <label>Email<input type="email" value={form.email} onChange={set('email')} /></label>
        <label>Password<input type="password" value={form.password} onChange={set('password')} /></label>
        <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
        <p className="muted">Already registered? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
