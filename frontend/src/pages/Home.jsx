import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function Home() {
  const [theme, setTheme] = useState(localStorage.getItem('ac-theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ac-theme', theme);
  }, [theme]);

  return (
    <div>
      <header className="public-nav">
        <Link to="/" className="brand">
          <span className="brand-mark">AC</span>
          <span>AutoCare</span>
        </Link>
        <div className="toolbar">
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            className="btn btn-ghost btn-sm"
          >
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <Link to="/login" className="btn btn-ghost btn-sm">
            Sign In
          </Link>
          <Link to="/register" className="btn btn-primary btn-sm">
            Launch App
          </Link>
        </div>
      </header>

      <section className="hero">
        <div>
          <span className="hero-tag">● Live Fleet &amp; Maintenance Intelligence</span>
          <h1>
            Next-Gen Vehicle <span>Telemetry &amp; Service OS</span>
          </h1>
          <p>
            Track multi-vehicle fleets, calculate real km/L fuel economy, predict
            10,000 km maintenance windows, generate printable invoices, and manage
            workshop bays—all backed by React, Node.js, Express, and MongoDB.
          </p>
          <div className="toolbar">
            <Link to="/register" className="btn btn-primary">
              Create Workspace →
            </Link>
            <Link to="/login" className="btn btn-ghost">
              Open Existing Account
            </Link>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <span className="card-title">Live Telemetry Engine</span>
            <span className="badge badge-completed">MERN + JWT RBAC</span>
          </div>

          <p className="page-sub">
            Built with an MVC REST API, dual Light/Dark themes, interactive SVG charts,
            and CSV audit exports.
          </p>

          <div className="telemetry-preview">
            <div className="mini-metric">
              <div className="kpi-label">Efficiency Engine</div>
              <div className="kpi-val mono" style={{ fontSize: '1.35rem' }}>
                km/L Auto
              </div>
              <div className="kpi-foot">Odometer-synced fuel logs</div>
            </div>
            <div className="mini-metric">
              <div className="kpi-label">Health Predictor</div>
              <div className="kpi-val mono" style={{ fontSize: '1.35rem' }}>
                10k Window
              </div>
              <div className="kpi-foot">1-click service booking</div>
            </div>
            <div className="mini-metric">
              <div className="kpi-label">Billing &amp; Audit</div>
              <div className="kpi-val mono" style={{ fontSize: '1.35rem' }}>
                PDF + CSV
              </div>
              <div className="kpi-foot">Printable service invoices</div>
            </div>
            <div className="mini-metric">
              <div className="kpi-label">Workshop Control</div>
              <div className="kpi-val mono" style={{ fontSize: '1.35rem' }}>
                Bay Matrix
              </div>
              <div className="kpi-foot">Admin role command center</div>
            </div>
          </div>
        </div>
      </section>

      <section className="features-strip">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">01 / Fleet Registry</span>
            <span className="kpi-icon">🚗</span>
          </div>
          <h3 style={{ margin: '0.5rem 0 0.25rem' }}>Vehicle Telemetry</h3>
          <p className="page-sub">
            Full CRUD with live search, mileage sorting, and license plate badges.
          </p>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">02 / Fuel &amp; Trip Calc</span>
            <span className="kpi-icon">⛽</span>
          </div>
          <h3 style={{ margin: '0.5rem 0 0.25rem' }}>Mileage &amp; Trip Simulator</h3>
          <p className="page-sub">
            Track refueling costs, compute km/L efficiency, and estimate trip budgets.
          </p>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">03 / Health Alerts</span>
            <span className="kpi-icon">🩺</span>
          </div>
          <h3 style={{ margin: '0.5rem 0 0.25rem' }}>Predictive Maintenance</h3>
          <p className="page-sub">
            Visual circular health rings show remaining km until the next service.
          </p>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">04 / Admin Command</span>
            <span className="kpi-icon">🛡️</span>
          </div>
          <h3 style={{ margin: '0.5rem 0 0.25rem' }}>Workshop Bay Control</h3>
          <p className="page-sub">
            Reassign service bays, update work-order states, and inspect user accounts.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Home;