import { useState, useSyncExternalStore } from 'react';
import { requestLog } from '../api/client.js';

/** Live list of every HTTP request the frontend actually sent — proof that buttons hit the backend. */
export default function NetworkLog() {
  const entries = useSyncExternalStore(requestLog.subscribe, requestLog.getSnapshot);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);

  return (
    <div className={`netlog ${open ? 'open' : ''}`}>
      <div className="netlog-bar" onClick={() => setOpen(!open)}>
        <strong>Network log</strong> <span>({entries.length} requests)</span>
        <span className="spacer" />
        {open && <button className="link" onClick={(e) => { e.stopPropagation(); requestLog.clear(); }}>clear</button>}
        <span>{open ? '▼' : '▲'}</span>
      </div>
      {open && (
        <div className="netlog-body">
          {entries.length === 0 && <div className="empty">No requests yet.</div>}
          {entries.map((e) => (
            <div key={e.id} className="netrow" onClick={() => setExpanded(expanded === e.id ? null : e.id)}>
              <div className="netline">
                <span className="time">{e.time}</span>
                <span className={`method m-${e.method}`}>{e.method}</span>
                <span className="url">{e.url}</span>
                <span className={`code ${e.ok ? 'ok' : 'bad'}`}>{e.status}</span>
                <span className="ms">{e.ms} ms</span>
                <span className="auth">{e.hasAuth ? '🔒 Bearer' : 'no token'}</span>
              </div>
              {expanded === e.id && (
                <div className="netdetail">
                  {e.requestBody && <><b>Request body</b><pre>{JSON.stringify(e.requestBody, null, 2)}</pre></>}
                  <b>Response</b><pre>{JSON.stringify(e.responseBody, null, 2)}</pre>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
