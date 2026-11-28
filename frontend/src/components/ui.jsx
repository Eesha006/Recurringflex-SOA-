export function Alert({ type = 'error', children, onClose }) {
  if (!children) return null;
  return (
    <div className={`alert alert-${type}`} role="alert">
      <span>{children}</span>
      {onClose && <button className="alert-x" onClick={onClose} aria-label="dismiss">×</button>}
    </div>
  );
}

export function Spinner({ label = 'Loading…' }) {
  return <div className="spinner"><span className="dot" /> {label}</div>;
}

export function Empty({ children }) {
  return <div className="empty">{children}</div>;
}

export function StatusBadge({ status }) {
  return <span className={`badge badge-${String(status).toLowerCase()}`}>{status}</span>;
}

export function Card({ title, right, children }) {
  return (
    <section className="card">
      {(title || right) && (
        <div className="card-head"><h2>{title}</h2><div>{right}</div></div>
      )}
      {children}
    </section>
  );
}

export function Json({ value }) {
  return <pre className="json">{JSON.stringify(value, null, 2)}</pre>;
}
