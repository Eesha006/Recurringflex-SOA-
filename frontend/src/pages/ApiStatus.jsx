import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import api, { BASE_URL } from '../api/client.js';
import { Card } from '../components/ui.jsx';

// Each probe is a REAL request. A 200 through the gateway proves: gateway up, route correct,
// Eureka lookup worked, the target service is up (and, for protected routes, that the JWT is accepted).
const probes = [
  { name: 'API Gateway (actuator health)', url: '/actuator/health', raw: true, note: 'Public, answered by the gateway itself' },
  { name: 'USER-SERVICE via gateway', url: '/api/users', note: 'GET /api/users (JWT required)' },
  { name: 'SUBSCRIPTION-SERVICE via gateway', url: '/api/subscriptions/plans', note: 'GET /api/subscriptions/plans (JWT required)' },
  { name: 'PAYMENT-SERVICE via gateway', url: '/api/payments', note: 'GET /api/payments (JWT required)' }
];

async function runProbe(p) {
  const start = performance.now();
  try {
    const res = p.raw ? await axios.get(`${BASE_URL}${p.url}`, { timeout: 8000 }) : await api.get(p.url, { timeout: 8000 });
    const ok = p.raw ? res.data?.status === 'UP' : true;
    return { ok, code: res.status, ms: Math.round(performance.now() - start), detail: p.raw ? `status: ${res.data?.status}` : 'OK' };
  } catch (e) {
    const code = e.response ? e.response.status : 'NETWORK';
    const detail = e.response
      ? (e.response.data?.message || e.response.data?.error || 'error')
      : `No response from ${BASE_URL}`;
    return { ok: false, code, ms: Math.round(performance.now() - start), detail };
  }
}

export default function ApiStatus() {
  const [results, setResults] = useState({});
  const [checking, setChecking] = useState(false);

  const check = useCallback(async () => {
    setChecking(true);
    const entries = await Promise.all(probes.map(async (p) => [p.name, await runProbe(p)]));
    setResults(Object.fromEntries(entries));
    setChecking(false);
  }, []);

  useEffect(() => { check(); }, [check]);

  return (
    <>
      <div className="page-head">
        <h1>API Status</h1>
        <button className="btn btn-ghost" onClick={check} disabled={checking}>{checking ? 'Checking…' : 'Re-check'}</button>
      </div>
      <Card title={`Gateway: ${BASE_URL}`}>
        <table>
          <thead><tr><th>Check</th><th>Request</th><th>Result</th><th>HTTP</th><th>Time</th></tr></thead>
          <tbody>
            {probes.map((p) => {
              const r = results[p.name];
              return (
                <tr key={p.name}>
                  <td>{p.name}</td><td className="muted small">{p.note}</td>
                  <td>{!r ? '…' : <span className={`badge ${r.ok ? 'badge-active' : 'badge-cancelled'}`}>{r.ok ? 'UP' : 'DOWN'}</span>} <span className="muted small">{r?.ok ? '' : r?.detail}</span></td>
                  <td>{r?.code ?? ''}</td><td>{r ? `${r.ms} ms` : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="muted small">
          A 503 here means the gateway is up but that service isn't registered in Eureka. “NETWORK” means the gateway itself
          is unreachable or CORS blocked the call. Eureka dashboard: <a href="http://localhost:8761" target="_blank" rel="noreferrer">http://localhost:8761</a>
        </p>
      </Card>
    </>
  );
}
