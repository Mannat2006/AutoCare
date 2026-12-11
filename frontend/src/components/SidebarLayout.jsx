import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import API from './api';

const Icons = {
  dashboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  car: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
      <circle cx="7" cy="17" r="2" />
      <circle cx="17" cy="17" r="2" />
    </svg>
  ),
  wrench: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  fuel: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 22h12" />
      <path d="M4 9h10" />
      <path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18" />
      <path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5" />
    </svg>
  ),
  activity: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  folder: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
    </svg>
  ),
  zap: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  search: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
};

function SidebarLayout({ children }) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('ac-theme') || 'dark');
  const [quickQuery, setQuickQuery] = useState('');
  const [searchPool, setSearchPool] = useState([]);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ac-theme', theme);
  }, [theme]);

  useEffect(() => {
    const loadSearchIndex = async () => {
      try {
        const [vRes, sRes] = await Promise.all([
          API.get('/vehicles'),
          API.get('/services'),
        ]);
        const vItems = (Array.isArray(vRes.data) ? vRes.data : []).map((v) => ({
          id: v._id,
          label: `${v.make} ${v.model} (${v.licensePlate})`,
          tag: 'Vehicle',
          to: '/vehicles',
        }));
        const sItems = (Array.isArray(sRes.data) ? sRes.data : []).map((s) => ({
          id: s._id,
          label: `${s.serviceType} — ₹${Number(s.cost || 0).toLocaleString('en-IN')}`,
          tag: s.status || 'Service',
          to: '/services',
        }));
        setSearchPool([...vItems, ...sItems]);
      } catch {
        setSearchPool([]);
      }
    };
    loadSearchIndex();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const closeSidebar = () => setOpen(false);
  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const hits = quickQuery.trim()
    ? searchPool
        .filter((item) =>
          item.label.toLowerCase().includes(quickQuery.toLowerCase())
        )
        .slice(0, 6)
    : [];

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${open ? 'open' : ''}`}
        onClick={closeSidebar}
      />

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div>
          <Link
            to={user?.role === 'admin' ? '/admin' : '/dashboard'}
            className="brand"
            onClick={closeSidebar}
          >
            <span className="brand-mark">AC</span>
            <span>AutoCare</span>
          </Link>

          <div className="sidebar-section-label">Core Platform</div>
          <nav className="sidebar-nav">
            {user?.role === 'admin' ? (
              <NavLink
                to="/admin"
                onClick={closeSidebar}
                className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
              >
                <span className="side-link-left">
                  {Icons.shield}
                  <span>Admin Command</span>
                </span>
                <span className="nav-dot" />
              </NavLink>
            ) : (
              <NavLink
                to="/dashboard"
                onClick={closeSidebar}
                className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
              >
                <span className="side-link-left">
                  {Icons.dashboard}
                  <span>Analytics Hub</span>
                </span>
                <span className="nav-dot" />
              </NavLink>
            )}

            <NavLink
              to="/vehicles"
              onClick={closeSidebar}
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
            >
              <span className="side-link-left">
                {Icons.car}
                <span>Fleet Vehicles</span>
              </span>
            </NavLink>

            <NavLink
              to="/services"
              onClick={closeSidebar}
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
            >
              <span className="side-link-left">
                {Icons.wrench}
                <span>Service &amp; Invoices</span>
              </span>
            </NavLink>

            <NavLink
              to="/fuel"
              onClick={closeSidebar}
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
            >
              <span className="side-link-left">
                {Icons.fuel}
                <span>Fuel &amp; Trip Calc</span>
              </span>
            </NavLink>

            <div className="sidebar-section-label">Intelligence</div>

            <NavLink
              to="/health"
              onClick={closeSidebar}
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
            >
              <span className="side-link-left">
                {Icons.activity}
                <span>Health Diagnostics</span>
              </span>
            </NavLink>

            <NavLink
              to="/compliance"
              onClick={closeSidebar}
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
            >
              <span className="side-link-left">
                {Icons.folder}
                <span>Glovebox &amp; Safety</span>
              </span>
            </NavLink>

            <NavLink
              to="/intelligence"
              onClick={closeSidebar}
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
            >
              <span className="side-link-left">
                {Icons.zap}
                <span>EMI, Compare &amp; SOS</span>
              </span>
            </NavLink>
          </nav>
        </div>

        <div
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '0.85rem',
          }}
        >
          <div style={{ fontSize: '0.86rem', fontWeight: 700 }}>{user?.name}</div>
          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              marginBottom: '0.7rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {user?.email}
          </div>
          <button onClick={handleLogout} className="btn btn-danger btn-sm btn-full">
            Sign Out
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setOpen((prev) => !prev)}
            >
              ☰
            </button>

            <div className="global-search">
              <span className="search-icon">{Icons.search}</span>
              <input
                type="text"
                placeholder="Search plates, vehicles, services..."
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
              />
              <span className="kbd-hint">FIND</span>
              {hits.length > 0 && (
                <div className="search-dropdown">
                  {hits.map((h) => (
                    <Link
                      key={h.id}
                      to={h.to}
                      className="search-hit"
                      onClick={() => setQuickQuery('')}
                    >
                      <span>{h.label}</span>
                      <span className="role-pill">{h.tag}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="toolbar">
            <button
              type="button"
              onClick={toggleTheme}
              className="btn btn-ghost btn-sm"
            >
              {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
            <span className="role-pill">
              {user?.role === 'admin' ? 'Admin' : 'Owner'}
            </span>
          </div>
        </header>

        <main className="page-wrap">{children}</main>
      </div>
    </div>
  );
}

export default SidebarLayout;