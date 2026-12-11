import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../components/api';
import Toast from '../components/Toast';

function UserDashboard() {
  const [vehicles, setVehicles] = useState([]);
  const [services, setServices] = useState([]);
  const [fuelLogs, setFuelLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  useEffect(() => {
    const load = async () => {
      try {
        const [vRes, sRes, fRes] = await Promise.allSettled([
          API.get('/vehicles'),
          API.get('/services'),
          API.get('/fuel'),
        ]);
        setVehicles(
          vRes.status === 'fulfilled' && Array.isArray(vRes.value.data)
            ? vRes.value.data
            : []
        );
        setServices(
          sRes.status === 'fulfilled' && Array.isArray(sRes.value.data)
            ? sRes.value.data
            : []
        );
        setFuelLogs(
          fRes.status === 'fulfilled' && Array.isArray(fRes.value.data)
            ? fRes.value.data
            : []
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const runLiveScan = () => {
    setScanning(true);
    setScanResult(null);
    setTimeout(() => {
      const dueCount = vehicles.filter((v) => {
        const rem = Number(v.mileage || 0) % 10000;
        return rem >= 9000;
      }).length;
      const grade =
        vehicles.length === 0 ? 'B' : dueCount === 0 ? 'A+' : dueCount === 1 ? 'A-' : 'B+';

      setScanResult({
        grade,
        checked: vehicles.length,
        dueCount,
        timestamp: new Date().toLocaleTimeString(),
      });
      setScanning(false);
      setToast({ message: `Diagnostic scan complete — Fleet Grade: ${grade}`, type: 'success' });
    }, 900);
  };

  const exportCsvReport = () => {
    const rows = [
      ['Category', 'Vehicle', 'Description', 'Amount (INR)', 'Status', 'Date'],
      ...services.map((s) => [
        'Maintenance',
        s.vehicle ? `${s.vehicle.make} ${s.vehicle.model}` : 'Vehicle',
        s.serviceType,
        s.cost || 0,
        s.status || 'Completed',
        s.date ? new Date(s.date).toLocaleDateString() : '',
      ]),
      ...fuelLogs.map((f) => [
        'Fuel',
        f.vehicle ? `${f.vehicle.make} ${f.vehicle.model}` : 'Vehicle',
        `${f.liters}L @ INR ${f.pricePerLiter}/L`,
        f.totalCost || 0,
        'Recorded',
        f.date ? new Date(f.date).toLocaleDateString() : '',
      ]),
    ];

    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'AutoCare_Expense_Report.csv';
    link.click();
    URL.revokeObjectURL(url);
    setToast({ message: 'CSV Expense Report downloaded', type: 'success' });
  };

  if (loading) return <div className="spinner" />;

  const serviceSpend = services.reduce((acc, s) => acc + Number(s.cost || 0), 0);
  const fuelSpend = fuelLogs.reduce((acc, f) => acc + Number(f.totalCost || 0), 0);
  const totalSpend = serviceSpend + fuelSpend;

  const completed = services.filter((s) => s.status === 'Completed').length;
  const inProgress = services.filter((s) => s.status === 'In Progress').length;
  const scheduled = services.filter((s) => s.status === 'Scheduled').length;
  const totalCount = services.length || 1;

  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleString('en-US', { month: 'short' }),
      total: 0,
    });
  }

  services.forEach((s) => {
    if (!s.date) return;
    const d = new Date(s.date);
    const bucket = months.find((m) => m.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (bucket) bucket.total += Number(s.cost || 0);
  });

  fuelLogs.forEach((f) => {
    if (!f.date) return;
    const d = new Date(f.date);
    const bucket = months.find((m) => m.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (bucket) bucket.total += Number(f.totalCost || 0);
  });

  const maxMonthly = Math.max(...months.map((m) => m.total), 1);

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const serviceRatio = totalSpend > 0 ? serviceSpend / totalSpend : 0.5;
  const serviceArc = circumference * serviceRatio;

  const badgeClass = (status) => {
    if (status === 'Completed') return 'badge-completed';
    if (status === 'In Progress') return 'badge-progress';
    return 'badge-scheduled';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics Hub</h1>
          <p className="page-sub">
            Real-time fleet telemetry, expense distribution, and instant diagnostics
          </p>
        </div>
        <div className="toolbar">
          <button
            type="button"
            onClick={runLiveScan}
            disabled={scanning}
            className="btn btn-ghost btn-sm"
          >
            {scanning ? 'Scanning Fleet...' : 'Run Diagnostic Scan'}
          </button>
          <button type="button" onClick={exportCsvReport} className="btn btn-ghost btn-sm">
            Export CSV
          </button>
          <Link to="/services" className="btn btn-primary btn-sm">
            + New Work Order
          </Link>
        </div>
      </div>

      {/* Live Diagnostic Scan Result + Unlockable Fleet Badges */}
      <div className="card">
        <div className="card-head" style={{ marginBottom: '0.5rem' }}>
          <div>
            <span className="card-title">Fleet Readiness &amp; Milestones</span>
            <p className="page-sub">
              {scanResult
                ? `Scanned ${scanResult.checked} vehicle(s) at ${scanResult.timestamp} — ${scanResult.dueCount} due soon.`
                : 'Click "Run Diagnostic Scan" above to grade your fleet health in real time.'}
            </p>
          </div>
          {scanResult && (
            <span className="badge badge-completed mono" style={{ fontSize: '0.88rem', padding: '0.35rem 0.85rem' }}>
              Grade: {scanResult.grade}
            </span>
          )}
        </div>

        <div className="achievement-strip">
          <span className={`ach-chip ${vehicles.length >= 1 ? 'unlocked' : ''}`}>
            {vehicles.length >= 1 ? '●' : '○'} Fleet Captain ({vehicles.length} vehicles)
          </span>
          <span className={`ach-chip ${completed >= 1 ? 'unlocked' : ''}`}>
            {completed >= 1 ? '●' : '○'} Maintenance Pro ({completed} completed)
          </span>
          <span className={`ach-chip ${fuelLogs.length >= 2 ? 'unlocked' : ''}`}>
            {fuelLogs.length >= 2 ? '●' : '○'} Eco Tracker ({fuelLogs.length} fuel logs)
          </span>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Active Fleet</span>
            <span className="kpi-icon mono">01</span>
          </div>
          <div className="kpi-val">{vehicles.length}</div>
          <div className="kpi-foot">Registered vehicles</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Maintenance Spend</span>
            <span className="kpi-icon mono">02</span>
          </div>
          <div className="kpi-val">₹{serviceSpend.toLocaleString('en-IN')}</div>
          <div className="kpi-foot">{services.length} service records</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Fuel Expenditure</span>
            <span className="kpi-icon mono">03</span>
          </div>
          <div className="kpi-val">₹{fuelSpend.toLocaleString('en-IN')}</div>
          <div className="kpi-foot">{fuelLogs.length} refuel entries</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Operating Cost</span>
            <span className="kpi-icon mono">04</span>
          </div>
          <div className="kpi-val">₹{totalSpend.toLocaleString('en-IN')}</div>
          <div className="kpi-foot">Combined service + fuel</div>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="card">
          <div className="card-head">
            <span className="card-title">6-Month Operating Spend</span>
            <span className="role-pill mono">INR ₹</span>
          </div>
          <div className="bar-chart">
            {months.map((m) => {
              const pct = Math.round((m.total / maxMonthly) * 100);
              return (
                <div className="bar-col" key={m.key}>
                  <span className="bar-amt">
                    {m.total > 0 ? `₹${m.total.toLocaleString('en-IN')}` : ''}
                  </span>
                  <div
                    className="bar-pillar"
                    style={{ height: `${m.total > 0 ? Math.max(pct, 10) : 4}%` }}
                  />
                  <span className="bar-lbl">{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <span className="card-title">Cost Composition</span>
          </div>

          <div className="donut-wrap" style={{ marginBottom: '1.15rem' }}>
            <svg width="128" height="128" viewBox="0 0 128 128">
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="var(--accent-secondary)"
                strokeWidth="13"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="var(--accent-bright)"
                strokeWidth="13"
                strokeDasharray={`${serviceArc} ${circumference}`}
                transform="rotate(-90 64 64)"
              />
              <text
                x="64"
                y="68"
                textAnchor="middle"
                fill="var(--text-primary)"
                fontSize="14"
                fontWeight="800"
              >
                {totalSpend > 0 ? `${Math.round(serviceRatio * 100)}%` : '0%'}
              </text>
            </svg>

            <div style={{ flex: 1, minWidth: '130px' }}>
              <div className="legend-item">
                <span>
                  <span className="legend-dot" style={{ background: 'var(--accent-bright)' }} />
                  Service
                </span>
                <strong className="mono">₹{serviceSpend.toLocaleString('en-IN')}</strong>
              </div>
              <div className="legend-item">
                <span>
                  <span className="legend-dot" style={{ background: 'var(--accent-secondary)' }} />
                  Fuel
                </span>
                <strong className="mono">₹{fuelSpend.toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </div>

          <div className="status-row">
            <div className="status-meta">
              <span>Completed Work Orders</span>
              <span>
                {completed} / {services.length}
              </span>
            </div>
            <div className="track">
              <div
                className="fill"
                style={{
                  width: `${Math.round((completed / totalCount) * 100)}%`,
                  background: 'var(--accent-secondary)',
                }}
              />
            </div>
          </div>

          <div className="status-row" style={{ marginBottom: 0 }}>
            <div className="status-meta">
              <span>Active / Scheduled</span>
              <span>{inProgress + scheduled}</span>
            </div>
            <div className="track">
              <div
                className="fill"
                style={{
                  width: `${Math.round(((inProgress + scheduled) / totalCount) * 100)}%`,
                  background: 'var(--amber)',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <span className="card-title">Recent Service Work Orders</span>
          <Link to="/health" className="btn btn-ghost btn-sm">
            Health Diagnostics →
          </Link>
        </div>

        {services.length === 0 ? (
          <p className="page-sub">
            No service records yet. Register a vehicle and log a service or fuel entry to populate live analytics.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Vehicle</th>
                  <th>Service</th>
                  <th>Bay</th>
                  <th>Status</th>
                  <th>Cost</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {services.slice(0, 5).map((s) => (
                  <tr key={s._id}>
                    <td>{s.vehicle ? `${s.vehicle.make} ${s.vehicle.model}` : 'Vehicle'}</td>
                    <td>{s.serviceType}</td>
                    <td>{s.serviceBay || 'Bay 1 - General'}</td>
                    <td>
                      <span className={`badge ${badgeClass(s.status)}`}>{s.status}</span>
                    </td>
                    <td className="mono">₹{Number(s.cost || 0).toLocaleString('en-IN')}</td>
                    <td>{s.date ? new Date(s.date).toLocaleDateString() : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}

export default UserDashboard;