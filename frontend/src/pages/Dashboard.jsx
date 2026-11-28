import { useCallback } from 'react';
import { useLoad } from '../hooks.js';
import { userApi, planApi, subscriptionApi, paymentApi } from '../api/services.js';
import { errorMessage } from '../api/client.js';
import { Alert, Card, Spinner } from '../components/ui.jsx';

export default function Dashboard() {
  // Four real backend calls, in parallel. A failure in one does not hide the others.
  const fetchAll = useCallback(async () => {
    const names = ['users', 'plans', 'subscriptions', 'payments'];
    const results = await Promise.allSettled([userApi.list(), planApi.list(), subscriptionApi.list(), paymentApi.list()]);
    const out = {}; const failures = [];
    results.forEach((r, i) => {
      if (r.status === 'fulfilled') out[names[i]] = r.value;
      else failures.push(`${names[i]}: ${errorMessage(r.reason)}`);
    });
    return { ...out, failures };
  }, []);
  const { data, loading, error, reload } = useLoad(fetchAll);

  if (loading && !data) return <Spinner />;
  const subs = data?.subscriptions;
  const pays = data?.payments;
  const count = (arr, s) => (arr ? arr.filter((x) => x.status === s).length : '—');
  const authorizedTotal = pays ? pays.filter((p) => p.status === 'AUTHORIZED').reduce((a, p) => a + Number(p.amount), 0) : '—';

  const stats = [
    ['Users', data?.users?.length ?? '—'],
    ['Plans', data?.plans?.length ?? '—'],
    ['Active subscriptions', count(subs, 'ACTIVE'), 'green'],
    ['Expired subscriptions', count(subs, 'EXPIRED'), 'amber'],
    ['Cancelled subscriptions', count(subs, 'CANCELLED'), 'red'],
    ['Payments authorized', pays ? pays.filter((p) => p.status === 'AUTHORIZED').length : '—', 'green'],
    ['Payments failed', pays ? pays.filter((p) => p.status === 'FAILED').length : '—', 'red'],
    ['Authorized amount', authorizedTotal]
  ];

  return (
    <>
      <div className="page-head">
        <h1>Dashboard</h1>
        <button className="btn btn-ghost" onClick={reload} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button>
      </div>
      <Alert>{error}</Alert>
      {data?.failures?.length > 0 && <Alert>{`Some data could not be loaded — ${data.failures.join(' | ')}`}</Alert>}
      <div className="stats">
        {stats.map(([label, value, tone]) => (
          <div key={label} className={`stat ${tone || ''}`}><div className="stat-v">{value}</div><div className="stat-l">{label}</div></div>
        ))}
      </div>
      <Card title="How these numbers are produced">
        <p className="muted">
          Each tile is computed from live responses of GET /api/users, /api/subscriptions/plans, /api/subscriptions and
          /api/payments through the gateway. Open the <b>Network log</b> (bottom of the screen) to see the four requests.
        </p>
      </Card>
    </>
  );
}
