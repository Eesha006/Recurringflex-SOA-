import { useCallback, useState } from 'react';
import { useLoad, fmtDate } from '../hooks.js';
import { paymentApi } from '../api/services.js';
import { errorMessage } from '../api/client.js';
import { Alert, Card, Empty, Json, Spinner, StatusBadge } from '../components/ui.jsx';

export default function Payments() {
  const [subFilter, setSubFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const fetchPayments = useCallback(
    () => (activeFilter ? paymentApi.bySubscription(activeFilter) : paymentApi.list()),
    [activeFilter]
  );
  const { data, loading, error, reload } = useLoad(fetchPayments);

  const [form, setForm] = useState({ subscriptionId: '', amount: '' });
  const [formError, setFormError] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  async function authorize(e) {
    e.preventDefault();
    setFormError(''); setResult(null);
    if (!Number.isInteger(Number(form.subscriptionId)) || Number(form.subscriptionId) < 1) return setFormError('Enter a subscription id');
    if (form.amount === '' || Number.isNaN(Number(form.amount))) return setFormError('Enter an amount (0 or less is rejected by the mock gateway)');
    setBusy(true);
    try {
      setResult(await paymentApi.authorize({ subscriptionId: Number(form.subscriptionId), amount: Number(form.amount) }));
      await reload();
    } catch (err) { setFormError(errorMessage(err)); }
    finally { setBusy(false); }
  }

  const rows = data || [];
  return (
    <>
      <div className="page-head"><h1>Payments</h1><button className="btn btn-ghost" onClick={reload}>Refresh</button></div>
      <Alert>{error}</Alert>
      <div className="grid-2">
        <Card title="Mock payment authorization">
          <form onSubmit={authorize} className="form">
            <Alert>{formError}</Alert>
            <label>Subscription ID<input type="number" value={form.subscriptionId} onChange={(e) => setForm({ ...form, subscriptionId: e.target.value })} /></label>
            <label>Amount<input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></label>
            <button className="btn" disabled={busy}>{busy ? 'Authorizing…' : 'Authorize (mock)'}</button>
            <p className="muted small">Rule in payment-service: amount &gt; 0 → AUTHORIZED, otherwise FAILED. This only records a payment; it does not change any subscription.</p>
          </form>
          {result && <Json value={result} />}
        </Card>
        <Card
          title={`Payment history${activeFilter ? ` for subscription ${activeFilter}` : ''} (${rows.length})`}
          right={
            <form className="form inline" onSubmit={(e) => { e.preventDefault(); setActiveFilter(subFilter.trim()); }}>
              <input type="number" placeholder="subscription id" value={subFilter} onChange={(e) => setSubFilter(e.target.value)} />
              <button className="btn btn-sm">Filter</button>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => { setSubFilter(''); setActiveFilter(''); }}>All</button>
            </form>
          }
        >
          {loading && !data ? <Spinner /> : !rows.length ? <Empty>No payments recorded.</Empty> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Payment</th><th>Subscription</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>{rows.map((p) => (
                  <tr key={p.paymentId}><td>{p.paymentId}</td><td>{p.subscriptionId}</td><td>{p.amount}</td>
                    <td><StatusBadge status={p.status} /></td><td>{fmtDate(p.paymentDate)}</td></tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
