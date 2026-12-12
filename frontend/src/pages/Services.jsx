import React, { useEffect, useState } from 'react';
import API from '../components/api';
import Toast from '../components/Toast';

const makeInitialForm = (defaultVehicle = '') => ({
  vehicle: defaultVehicle,
  serviceType: '',
  cost: '',
  date: new Date().toISOString().split('T')[0],
  status: 'Completed',
  serviceBay: 'Bay 1 - General',
  technician: 'AutoCare Specialist',
  notes: '',
});

function Services() {
  const [vehicles, setVehicles] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(makeInitialForm());
  const [editingId, setEditingId] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date-desc');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const vRes = await API.get('/vehicles');
      const vList = Array.isArray(vRes.data) ? vRes.data : [];
      setVehicles(vList);
      setForm((prev) => ({
        ...prev,
        vehicle: prev.vehicle || vList[0]?._id || '',
      }));
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to load vehicles',
        type: 'error',
      });
    }

    try {
      const sRes = await API.get('/services');
      const sList = Array.isArray(sRes.data) ? sRes.data : [];
      setServices(sList);
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to load service logs',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(makeInitialForm(vehicles[0]?._id || ''));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.vehicle) {
      setToast({ message: 'Please add a vehicle first', type: 'error' });
      return;
    }
    if (Number(form.cost) < 0) {
      setToast({ message: 'Cost cannot be negative', type: 'error' });
      return;
    }

    const payload = { ...form, cost: Number(form.cost) };

    try {
      if (editingId) {
        await API.put(`/services/${editingId}`, payload);
        setToast({ message: 'Service log updated', type: 'success' });
      } else {
        await API.post('/services', payload);
        setToast({ message: 'Service log added', type: 'success' });
      }
      resetForm();
      fetchAll();
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Could not save service',
        type: 'error',
      });
    }
  };

  const startEdit = (s) => {
    setEditingId(s._id);
    setForm({
      vehicle: s.vehicle?._id || s.vehicle || '',
      serviceType: s.serviceType,
      cost: s.cost,
      date: s.date ? new Date(s.date).toISOString().split('T')[0] : '',
      status: s.status || 'Completed',
      serviceBay: s.serviceBay || 'Bay 1 - General',
      technician: s.technician || 'AutoCare Specialist',
      notes: s.notes || '',
    });
  };

  const handleQuickStatus = async (id, status) => {
    try {
      await API.put(`/services/${id}`, { status });
      setToast({ message: `Marked as ${status}`, type: 'success' });
      fetchAll();
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Status update failed',
        type: 'error',
      });
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/services/${id}`);
      if (editingId === id) resetForm();
      if (receipt?._id === id) setReceipt(null);
      setToast({ message: 'Service record deleted', type: 'success' });
      fetchAll();
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Delete failed',
        type: 'error',
      });
    }
  };

  const badgeClass = (status) => {
    if (status === 'Completed') return 'badge-completed';
    if (status === 'In Progress') return 'badge-progress';
    return 'badge-scheduled';
  };

  const filtered = services
    .filter((s) => (statusFilter === 'All' ? true : s.status === statusFilter))
    .filter((s) =>
      `${s.serviceType} ${s.notes || ''} ${s.serviceBay || ''} ${s.vehicle?.make || ''} ${s.vehicle?.model || ''}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'cost-high') return Number(b.cost) - Number(a.cost);
      if (sortBy === 'cost-low') return Number(a.cost) - Number(b.cost);
      if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
      return new Date(b.date) - new Date(a.date);
    });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Service &amp; Maintenance Logs</h1>
          <p className="page-sub">
            Track work orders, filter by status, generate receipts, and edit records
          </p>
        </div>
      </div>

      {receipt && (
        <div className="card" style={{ borderColor: 'var(--border-strong)' }}>
          <div className="card-head">
            <div>
              <span className="hero-tag" style={{ marginBottom: '0.35rem' }}>
                Service Invoice Summary
              </span>
              <h3 style={{ fontSize: '1.2rem' }}>
                {receipt.serviceType} —{' '}
                {receipt.vehicle
                  ? `${receipt.vehicle.make} ${receipt.vehicle.model} (${receipt.vehicle.licensePlate})`
                  : 'Vehicle'}
              </h3>
            </div>
            <div className="toolbar">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-primary btn-sm"
              >
                Print Invoice
              </button>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="btn btn-ghost btn-sm"
              >
                Close
              </button>
            </div>
          </div>

          <div className="kpi-grid" style={{ marginBottom: '0.5rem' }}>
            <div className="kpi-card">
              <div className="kpi-label">Billed Amount</div>
              <div className="kpi-val mono">
                ₹{Number(receipt.cost || 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Service Bay &amp; Tech</div>
              <div style={{ fontWeight: 700, marginTop: '0.4rem' }}>
                {receipt.serviceBay || 'Bay 1 - General'}
              </div>
              <div className="page-sub">{receipt.technician || 'AutoCare Specialist'}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Status &amp; Date</div>
              <div style={{ fontWeight: 700, marginTop: '0.4rem' }}>{receipt.status}</div>
              <div className="page-sub">
                {receipt.date ? new Date(receipt.date).toLocaleDateString() : '-'}
              </div>
            </div>
          </div>
          {receipt.notes && <p className="page-sub">Notes: {receipt.notes}</p>}
        </div>
      )}

      <div className="split-layout">
        <div className="card">
          <div className="card-head">
            <span className="card-title">
              {editingId ? 'Edit Service Log' : 'Log New Service'}
            </span>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn btn-ghost btn-sm">
                Cancel
              </button>
            )}
          </div>

          <div className="toolbar" style={{ marginBottom: '0.95rem' }}>
            {[
              {
                label: 'Oil Service (₹3,800)',
                type: 'Synthetic Oil & Filter Change',
                cost: 3800,
              },
              {
                label: 'Brake Pads (₹5,200)',
                type: 'Front & Rear Brake Pad Replacement',
                cost: 5200,
              },
              {
                label: 'AC & Alignment (₹2,400)',
                type: 'Wheel Alignment & AC Gas Recharge',
                cost: 2400,
              },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    serviceType: preset.type,
                    cost: preset.cost,
                  }))
                }
              >
                + {preset.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Vehicle</label>
              <select
                name="vehicle"
                value={form.vehicle}
                onChange={handleChange}
                disabled={Boolean(editingId)}
                required
              >
                <option value="">Select a vehicle</option>
                {vehicles.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.make} {v.model} ({v.licensePlate})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Service Type</label>
              <input
                name="serviceType"
                placeholder="e.g., Full Service, Brake Pads, Oil Change"
                value={form.serviceType}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Cost (₹)</label>
              <input
                type="number"
                name="cost"
                min="0"
                placeholder="3500"
                value={form.cost}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Service Date</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
                <option value="Scheduled">Scheduled</option>
              </select>
            </div>

            <div className="form-group">
              <label>Service Bay</label>
              <select name="serviceBay" value={form.serviceBay} onChange={handleChange}>
                <option value="Bay 1 - General">Bay 1 - General</option>
                <option value="Bay 2 - Diagnostics">Bay 2 - Diagnostics</option>
                <option value="Bay 3 - Engine & AC">Bay 3 - Engine &amp; AC</option>
              </select>
            </div>

            <div className="form-group">
              <label>Technician</label>
              <input
                name="technician"
                value={form.technician}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Notes</label>
              <textarea
                name="notes"
                rows="2"
                placeholder="Parts replaced, workshop notes..."
                value={form.notes}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              {editingId ? 'Update Service Log' : '+ Save Service Log'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-head">
            <span className="card-title">Service Records ({filtered.length})</span>
            <div className="toolbar">
              <input
                type="text"
                placeholder="Search service, bay, vehicle..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: '175px', padding: '0.45rem 0.7rem' }}
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ width: '140px', padding: '0.45rem 0.7rem' }}
              >
                <option value="All">All Status</option>
                <option value="Completed">Completed</option>
                <option value="In Progress">In Progress</option>
                <option value="Scheduled">Scheduled</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ width: '145px', padding: '0.45rem 0.7rem' }}
              >
                <option value="date-desc">Date: Newest</option>
                <option value="date-asc">Date: Oldest</option>
                <option value="cost-high">Cost: High-Low</option>
                <option value="cost-low">Cost: Low-High</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="spinner" />
          ) : filtered.length === 0 ? (
            <p className="page-sub">No service records match your search or filter.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Service &amp; Bay</th>
                    <th>Status</th>
                    <th>Cost</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr key={s._id}>
                      <td>
                        {s.vehicle ? `${s.vehicle.make} ${s.vehicle.model}` : 'Vehicle'}
                      </td>
                      <td>
                        <strong>{s.serviceType}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {s.serviceBay || 'Bay 1 - General'}
                          {s.notes ? ` • ${s.notes}` : ''}
                        </div>
                      </td>
                      <td>
                        <select
                          value={s.status}
                          onChange={(e) => handleQuickStatus(s._id, e.target.value)}
                          className={`badge ${badgeClass(s.status)}`}
                          style={{ width: 'auto', padding: '0.22rem 0.5rem' }}
                        >
                          <option value="Completed">Completed</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Scheduled">Scheduled</option>
                        </select>
                      </td>
                      <td className="mono">
                        ₹{Number(s.cost || 0).toLocaleString('en-IN')}
                      </td>
                      <td>{s.date ? new Date(s.date).toLocaleDateString() : '-'}</td>
                      <td>
                        <div className="toolbar">
                          <button
                            type="button"
                            onClick={() => setReceipt(s)}
                            className="btn btn-ghost btn-sm"
                          >
                            Invoice
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(s)}
                            className="btn btn-ghost btn-sm"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(s._id)}
                            className="btn btn-danger btn-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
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

export default Services;