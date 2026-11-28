import { useState } from 'react';
import { useLoad } from '../hooks.js';
import { planApi } from '../api/services.js';
import { errorMessage } from '../api/client.js';
import { Alert, Card, Empty, Spinner } from '../components/ui.jsx';

const fetchPlans = () => planApi.list();

export default function Plans() {
  const { data, loading, error, reload } = useLoad(fetchPlans);
  const [form, setForm] = useState({ name: '', price: '', durationInDays: '' });
  const [formError, setFormError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function create(e) {
    e.preventDefault();
    setFormError(''); setOk('');
    if (!form.name.trim()) return setFormError('Plan name is required');
    if (form.price === '' || Number(form.price) < 0) return setFormError('Price must be 0 or more (0 = payment will FAIL, useful for demo)');
    if (!Number.isInteger(Number(form.durationInDays)) || Number(form.durationInDays) < 1) return setFormError('Duration must be a whole number of days, at least 1');
    setBusy(true);
    try {
      const created = await planApi.create({                  // POST /api/subscriptions/plans
        name: form.name.trim(), price: Number(form.price), durationInDays: Number(form.durationInDays)
      });
      setOk(`Plan created with id ${created.id}`);
      setForm({ name: '', price: '', durationInDays: '' });
      await reload();
    } catch (err) { setFormError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  return (
    <>
      <div className="page-head"><h1>Plans</h1><button className="btn btn-ghost" onClick={reload}>Refresh</button></div>
      <Alert>{error}</Alert>
      <div className="grid-2">
        <Card title={`Subscription plans${data ? ` (${data.length})` : ''}`}>
          {loading && !data ? <Spinner /> : !data?.length ? <Empty>No plans yet — create one.</Empty> : (
            <table>
              <thead><tr><th>ID</th><th>Name</th><th>Price</th><th>Duration</th></tr></thead>
              <tbody>{data.map((p) => (
                <tr key={p.id}><td>{p.id}</td><td>{p.name}</td><td>{p.price}</td><td>{p.durationInDays} days</td></tr>
              ))}</tbody>
            </table>
          )}
          <p className="muted small">The backend has no update/delete plan endpoints, so this page is list / create only.</p>
        </Card>
        <Card title="Create plan">
          <form onSubmit={create} className="form">
            <Alert>{formError}</Alert><Alert type="success">{ok}</Alert>
            <label>Name<input value={form.name} onChange={set('name')} placeholder="Premium" /></label>
            <label>Price<input type="number" step="0.01" value={form.price} onChange={set('price')} placeholder="999" /></label>
            <label>Duration (days)<input type="number" value={form.durationInDays} onChange={set('durationInDays')} placeholder="30" /></label>
            <button className="btn" disabled={busy}>{busy ? 'Creating…' : 'Create plan'}</button>
          </form>
        </Card>
      </div>
    </>
  );
}
