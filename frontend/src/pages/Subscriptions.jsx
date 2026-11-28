import { useCallback, useState } from 'react';
import { useLoad, fmtDate } from '../hooks.js';
import { planApi, subscriptionApi } from '../api/services.js';
import { errorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Alert, Card, Empty, Json, Spinner, StatusBadge } from '../components/ui.jsx';

export default function Subscriptions() {
  const { user } = useAuth();
  const [filterUser, setFilterUser] = useState('');
  const [activeFilter, setActiveFilter] = useState('');   // '' = all
  const fetchSubs = useCallback(
    () => (activeFilter ? subscriptionApi.byUser(activeFilter) : subscriptionApi.list()),
    [activeFilter]
  );
  const fetchPlans = useCallback(() => planApi.list(), []);
  const subs = useLoad(fetchSubs);
  const plans = useLoad(fetchPlans);

  const [form, setForm] = useState({ userId: String(user?.userId ?? ''), planId: '' });
  const [formError, setFormError] = useState('');
  const [msg, setMsg] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [activating, setActivating] = useState(false);
  const [lastResponse, setLastResponse] = useState(null);
  const [lookupId, setLookupId] = useState('');
  const [lookup, setLookup] = useState(null);
  const [lookupError, setLookupError] = useState('');

  async function activate(e) {
    e.preventDefault();
    setFormError(''); setMsg(''); setActionError('');
    if (!Number.isInteger(Number(form.userId)) || Number(form.userId) < 1) return setFormError('Enter a valid user id');
    if (!form.planId) return setFormError('Choose a plan');
    setActivating(true);
    try {
      const res = await subscriptionApi.activate({ userId: Number(form.userId), planId: Number(form.planId) });
      setLastResponse(res);
      setMsg(res.message);                                  // real message from SubscriptionService
    } catch (err) {
      setActionError(errorMessage(err));                    // e.g. 402 when payment FAILED
    } finally {
      setActivating(false);
      subs.reload();                                        // always show the real resulting state
    }
  }

  async function act(kind, id) {
    setMsg(''); setActionError(''); setBusyId(id);
    try {
      const res = kind === 'renew' ? await subscriptionApi.renew(id) : await subscriptionApi.cancel(id);
      setLastResponse(res);
      setMsg(`#${id}: ${res.message} → status ${res.status}`);
    } catch (err) {
      setActionError(`#${id}: ${errorMessage(err)}`);
    } finally {
      setBusyId(null);
      subs.reload();
    }
  }

  async function doLookup(e) {
    e.preventDefault();
    setLookup(null); setLookupError('');
    if (!lookupId) return setLookupError('Enter a subscription id');
    try { setLookup(await subscriptionApi.get(lookupId)); }   // GET /api/subscriptions/{id}
    catch (err) { setLookupError(errorMessage(err)); }
  }

  const rows = subs.data || [];
  const planList = plans.data || [];

  return (
    <>
      <div className="page-head"><h1>Subscriptions</h1><button className="btn btn-ghost" onClick={subs.reload}>Refresh</button></div>
      <Alert type="success" onClose={() => setMsg('')}>{msg}</Alert>
      <Alert onClose={() => setActionError('')}>{actionError}</Alert>
      <Alert>{subs.error}</Alert>

      <div className="grid-2">
        <Card title="Activate subscription">
          <form onSubmit={activate} className="form">
            <Alert>{formError}</Alert>
            <label>User ID<input type="number" value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} /></label>
            <label>Plan
              <select value={form.planId} onChange={(e) => setForm({ ...form, planId: e.target.value })}>
                <option value="">— choose a plan —</option>
                {planList.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.price} / {p.durationInDays}d</option>)}
              </select>
            </label>
            {plans.error && <Alert>{plans.error}</Alert>}
            <button className="btn" disabled={activating}>{activating ? 'Contacting payment service…' : 'Activate'}</button>
            <p className="muted small">Calls POST /api/subscriptions/activate → subscription-service → payment-service. A failed payment returns 402 and the subscription is not ACTIVE.</p>
          </form>
        </Card>

        <Card title="Look up by ID">
          <form onSubmit={doLookup} className="form inline">
            <input type="number" placeholder="subscription id" value={lookupId} onChange={(e) => setLookupId(e.target.value)} />
            <button className="btn">GET</button>
          </form>
          <Alert>{lookupError}</Alert>
          {lookup && <Json value={lookup} />}
          {lastResponse && !lookup && (<><p className="muted small">Last action response:</p><Json value={lastResponse} /></>)}
        </Card>
      </div>

      <Card
        title={`Subscriptions${activeFilter ? ` for user ${activeFilter}` : ''} (${rows.length})`}
        right={
          <form className="form inline" onSubmit={(e) => { e.preventDefault(); setActiveFilter(filterUser.trim()); }}>
            <input type="number" placeholder="filter by user id" value={filterUser} onChange={(e) => setFilterUser(e.target.value)} />
            <button className="btn btn-sm">Filter</button>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => { setFilterUser(''); setActiveFilter(''); }}>All</button>
          </form>
        }
      >
        {subs.loading && !subs.data ? <Spinner /> : !rows.length ? <Empty>No subscriptions found.</Empty> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>User</th><th>Plan</th><th>Start</th><th>Expiry</th><th>Status</th><th>Payment</th><th>Actions</th></tr></thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td><td>{s.userId}</td><td>{s.planName}</td>
                    <td>{fmtDate(s.startDate)}</td><td>{fmtDate(s.expiryDate)}</td>
                    <td><StatusBadge status={s.status} /></td><td>{s.lastPaymentId ?? '—'}</td>
                    <td className="actions">
                      <button className="btn btn-sm" disabled={busyId === s.id || s.status === 'CANCELLED'} onClick={() => act('renew', s.id)}>Renew</button>
                      <button className="btn btn-sm btn-danger" disabled={busyId === s.id || s.status === 'CANCELLED'} onClick={() => act('cancel', s.id)}>Cancel</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
