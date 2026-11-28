import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import NetworkLog from './NetworkLog.jsx';

const links = [
  ['/', 'Dashboard'],
  ['/users', 'Users'],
  ['/plans', 'Plans'],
  ['/subscriptions', 'Subscriptions'],
  ['/payments', 'Payments'],
  ['/status', 'API Status']
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">Recurring<span>Flex</span></div>
        <nav>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="me">
          <div>{user?.name}</div>
          <small>{user?.email} · id {user?.userId}</small>
          <button className="btn btn-ghost" onClick={() => { logout(); navigate('/login'); }}>Log out</button>
        </div>
      </aside>
      <main className="content"><Outlet /></main>
      <NetworkLog />
    </div>
  );
}
