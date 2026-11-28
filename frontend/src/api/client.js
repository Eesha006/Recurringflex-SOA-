import axios from 'axios';

// Everything goes through the API Gateway. Change via VITE_API_BASE_URL in .env
export const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const TOKEN_KEY = 'rf_token';
const USER_KEY = 'rf_user';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  getUser: () => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
  },
  setUser: (u) => localStorage.setItem(USER_KEY, JSON.stringify(u)),
  clear: () => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); }
};

// ---------- tiny request log so you can SEE every real HTTP call in the UI ----------
let entries = [];
const listeners = new Set();
let counter = 0;
export const requestLog = {
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  getSnapshot() { return entries; },
  clear() { entries = []; listeners.forEach((l) => l()); }
};
function pushLog(entry) {
  entries = [entry, ...entries].slice(0, 30);
  listeners.forEach((l) => l());
}

const api = axios.create({ baseURL: BASE_URL, timeout: 15000, headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.metadata = { start: performance.now() };
  return config;
});

function safeParse(d) { try { return JSON.parse(d); } catch { return d; } }

function record(config, status, body, ok) {
  pushLog({
    id: ++counter,
    time: new Date().toLocaleTimeString(),
    method: (config.method || 'get').toUpperCase(),
    url: `${config.baseURL || ''}${config.url}`,
    hasAuth: Boolean(config.headers && config.headers.Authorization),
    requestBody: config.data ? safeParse(config.data) : null,
    status,
    ms: Math.round(performance.now() - (config.metadata?.start || performance.now())),
    ok,
    responseBody: body
  });
}

api.interceptors.response.use(
  (res) => { record(res.config, res.status, res.data, true); return res; },
  (err) => {
    const cfg = err.config || {};
    record(cfg, err.response ? err.response.status : 'NETWORK', err.response ? err.response.data : err.message, false);
    const isAuthCall = (cfg.url || '').includes('/api/users/login') || (cfg.url || '').includes('/api/users/register');
    if (err.response?.status === 401 && !isAuthCall) {
      tokenStore.clear();
      window.dispatchEvent(new Event('rf-unauthorized'));
    }
    return Promise.reject(err);
  }
);

/** Turn any axios error into a message that tells the user what actually went wrong. */
export function errorMessage(err) {
  if (err.response) {
    const { status, data } = err.response;
    const detail = (data && (data.message || data.error)) || '';
    if (status === 401) return `401 Unauthorized — ${detail || 'missing or invalid token'}`;
    if (status === 502 || status === 503 || status === 504)
      return `${status} — the gateway could not reach a backend service. Is it running and registered in Eureka? ${detail}`;
    return `${status} — ${detail || 'request failed'}`;
  }
  if (err.request) return `Cannot reach the API Gateway at ${BASE_URL}. Is it running? (also check CORS / the URL in .env)`;
  return err.message || 'Unexpected error';
}

export default api;
