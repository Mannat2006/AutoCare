import React, { useEffect, useState } from 'react';
import API from '../components/api';
import Toast from '../components/Toast';

const INSPECTION_ITEMS = [
  'Tire Tread & Cold Pressure (33 PSI)',
  'Engine Oil & Coolant Reservoir Levels',
  'Brake Pad Bite & ABS Warning Check',
  'Headlights, Indicators & Brake Lamps',
  'Battery Terminals & Alternator Voltage',
  'Windshield Wipers & Washer Fluid',
  'Spare Wheel, Jack & Lug Wrench',
  'First-Aid Kit & Warning Triangle',
];

function ComplianceVault() {
  const [vehicles, setVehicles] = useState([]);
  const [docs, setDocs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ac-compliance-docs') || '[]');
    } catch {
      return [];
    }
  });
  const [checked, setChecked] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ac-trip-checks') || '{}');
    } catch {
      return {};
    }
  });
  const [form, setForm] = useState({
    vehicleId: '',
    docType: 'Comprehensive Insurance',
    policyNumber: '',
    expiryDate: '',
  });
  const [toast, setToast] = useState({ message: '', type: 'success' });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await API.get('/vehicles');
        const list = Array.isArray(res.data) ? res.data : [];
        setVehicles(list);
        setForm((prev) => ({
          ...prev,
          vehicleId: prev.vehicleId || list[0]?._id || '',
        }));
      } catch {
        setVehicles([]);
      }
    };
    load();
  }, []);

  useEffect(() => {
    localStorage.setItem('ac-compliance-docs', JSON.stringify(docs));
  }, [docs]);

  useEffect(() => {
    localStorage.setItem('ac-trip-checks', JSON.stringify(checked));
  }, [checked]);

  const handleAddDoc = (e) => {
    e.preventDefault();
    const v = vehicles.find((item) => item._id === form.vehicleId);
    const vehicleLabel = v
      ? `${v.make} ${v.model} (${v.licensePlate})`
      : 'Primary Fleet Vehicle';

    const next = [
      {
        id: Date.now().toString(),
        vehicleLabel,
        docType: form.docType,
        policyNumber: form.policyNumber.toUpperCase().trim(),
        expiryDate: form.expiryDate,
      },
      ...docs,
    ];
    setDocs(next);
    setForm((prev) => ({ ...prev, policyNumber: '', expiryDate: '' }));
    setToast({ message: 'Compliance document saved to Glovebox', type: 'success' });
  };

  const removeDoc = (id) => {
    setDocs(docs.filter((d) => d.id !== id));
    setToast({ message: 'Document removed', type: 'success' });
  };

  const toggleCheck = (item) => {
    setChecked((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const getExpiryMeta = (dateStr) => {
    if (!dateStr) return { label: 'Active', badge: 'badge-completed' };
    const diff = Math.ceil(
      (new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    if (diff < 0) return { label: `Expired (${Math.abs(diff)}d ago)`, badge: 'badge-progress' };
    if (diff <= 30) return { label: `Expiring in ${diff}d`, badge: 'badge-scheduled' };
    return { label: `Valid (${diff}d left)`, badge: 'badge-completed' };
  };

  const completedChecks = INSPECTION_ITEMS.filter((i) => checked[i]).length;
  const readinessPct = Math.round((completedChecks / INSPECTION_ITEMS.length) * 100);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Digital Glovebox &amp; Safety Audit</h1>
          <p className="page-sub">
            Track insurance, PUC &amp; RC expiries alongside an 8-point pre-trip safety inspection
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <div>
            <span className="card-title">8-Point Pre-Trip Safety Checklist</span>
            <p className="page-sub">
              Click each checkpoint before travel to verify road-readiness
            </p>
          </div>
          <div className="toolbar">
            <span className="role-pill mono">Readiness: {readinessPct}%</span>
            <button
              type="button"
              onClick={() => setChecked({})}
              className="btn btn-ghost btn-sm"
            >
              Reset All
            </button>
          </div>
        </div>

        <div className="track" style={{ marginBottom: '1rem' }}>
          <div
            className="fill"
            style={{
              width: `${readinessPct}%`,
              background:
                readinessPct === 100 ? 'var(--accent-secondary)' : 'var(--accent-bright)',
            }}
          />
        </div>

        <div className="check-grid">
          {INSPECTION_ITEMS.map((item) => {
            const isDone = Boolean(checked[item]);
            return (
              <div
                key={item}
                onClick={() => toggleCheck(item)}
                className={`check-pill ${isDone ? 'checked' : ''}`}
              >
                <span>{isDone ? '✅' : '⬜'}</span>
                <span>{item}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="split-layout">
        <div className="card">
          <div className="card-head">
            <span className="card-title">Add Compliance Record</span>
          </div>

          <form onSubmit={handleAddDoc}>
            <div className="form-group">
              <label>Vehicle</label>
              <select
                value={form.vehicleId}
                onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
              >
                <option value="">Primary Fleet Vehicle</option>
                {vehicles.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.make} {v.model} ({v.licensePlate})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Document Type</label>
              <select
                value={form.docType}
                onChange={(e) => setForm({ ...form, docType: e.target.value })}
              >
                <option value="Comprehensive Insurance">Comprehensive Insurance</option>
                <option value="PUC Emission Certificate">PUC Emission Certificate</option>
                <option value="Registration Certificate (RC)">Registration Certificate (RC)</option>
                <option value="Roadside Assistance Plan">Roadside Assistance Plan</option>
              </select>
            </div>

            <div className="form-group">
              <label>Policy / Certificate Number</label>
              <input
                placeholder="e.g., POL-2026-88412"
                value={form.policyNumber}
                onChange={(e) => setForm({ ...form, policyNumber: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Valid Until</label>
              <input
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              + Save to Digital Glovebox
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-head">
            <span className="card-title">Stored Vehicle Documents ({docs.length})</span>
          </div>

          {docs.length === 0 ? (
            <p className="page-sub">
              No compliance records saved yet. Add an insurance policy or PUC certificate on the left.
            </p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Document</th>
                    <th>Reference No.</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {docs.map((d) => {
                    const meta = getExpiryMeta(d.expiryDate);
                    return (
                      <tr key={d.id}>
                        <td>{d.vehicleLabel}</td>
                        <td>
                          <strong>{d.docType}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            Expires: {new Date(d.expiryDate).toLocaleDateString()}
                          </div>
                        </td>
                        <td>
                          <span className="plate">{d.policyNumber}</span>
                        </td>
                        <td>
                          <span className={`badge ${meta.badge}`}>{meta.label}</span>
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => removeDoc(d.id)}
                            className="btn btn-danger btn-sm"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}

export default ComplianceVault;