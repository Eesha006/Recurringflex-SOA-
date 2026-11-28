import { useState } from 'react';
import { useLoad } from '../hooks.js';
import { userApi } from '../api/services.js';
import { errorMessage } from '../api/client.js';
import { Alert, Card, Empty, Json, Spinner } from '../components/ui.jsx';

const fetchUsers = () => userApi.list();

export default function Users() {
  const { data, loading, error, reload } = useLoad(fetchUsers);
  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [formError, setFormError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function view(id) {
    setDetailError(''); setDetail(null);
    try { setDetail(await userApi.get(id)); }                // GET /api/users/{id}
    catch (e) { setDetailError(errorMessage(e)); }
  }

  async function create(e) {
    e.preventDefault();
    setFormError(''); setOk('');
    if (!form.name.trim()) return setFormError('Name is required');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setFormError('Enter a valid email');
    if (!form.password) return setFormError('Password is required');
    setBusy(true);
    try {
      const res = await userApi.register(form);              // POST /api/users/register
      setOk(`${res.message} — new user id ${res.data?.id}`);
      setForm({ name: '', email: '', password: '' });
      await reload();                                         // re-read from backend
    } catch (err) { setFormError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  return (
    <>
      <div className="page-head"><h1>Users</h1><button className="btn btn-ghost" onClick={reload}>Refresh</button></div>
      <Alert>{error}</Alert>
      <div className="grid-2">
        <Card title={`All users${data ? ` (${data.length})` : ''}`}>
          {loading && !data ? <Spinner /> : !data?.length ? <Empty>No users yet.</Empty> : (
            <table>
              <thead><tr><th>ID</th><th>Name</th><th>Email</th><th /></tr></thead>
              <tbody>
                {data.map((u) => (
                  <tr key={u.id}><td>{u.id}</td><td>{u.name}</td><td>{u.email}</td>
                    <td><button className="btn btn-sm" onClick={() => view(u.id)}>View</button></td></tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="muted small">The backend has no update/delete user endpoints, so this page is list / view / create only.</p>
        </Card>
        <div>
          <Card title="Create user">
            <form onSubmit={create} className="form">
              <Alert>{formError}</Alert><Alert type="success">{ok}</Alert>
              <label>Name<input value={form.name} onChange={set('name')} /></label>
              <label>Email<input type="email" value={form.email} onChange={set('email')} /></label>
              <label>Password<input type="password" value={form.password} onChange={set('password')} /></label>
              <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Create user'}</button>
            </form>
          </Card>
          {(detail || detailError) && (
            <Card title="User details (GET /api/users/{id})">
              <Alert>{detailError}</Alert>{detail && <Json value={detail} />}
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
