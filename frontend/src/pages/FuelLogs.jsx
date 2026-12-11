import React, { useEffect, useState } from 'react';
import API from '../components/api';
import Toast from '../components/Toast';

const makeForm = (defaultVehicle = '') => ({
  vehicle: defaultVehicle,
  liters: '',
  pricePerLiter: '',
  odometer: '',
  station: '',
  date: new Date().toISOString().split('T')[0],
});

function FuelLogs() {
  const [vehicles, setVehicles] = useState([]);
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState(makeForm());
  const [vehicleFilter, setVehicleFilter] = useState('All');
  const [tripKm, setTripKm] = useState('350');
  const [tripFuelPrice, setTripFuelPrice] = useState('102');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const loadData = async () => {
    try {
      const [vRes, fRes] = await Promise.all([
        API.get('/vehicles'),
        API.get('/fuel'),
      ]);
      const vList = Array.isArray(vRes.data) ? vRes.data : [];
      const fList = Array.isArray(fRes.data) ? fRes.data : [];
      setVehicles(vList);
      setLogs(fList);
      setForm((prev) => ({
        ...prev,
        vehicle: prev.vehicle || vList[0]?._id || '',
      }));
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to load fuel logs',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.vehicle) {
      setToast({ message: 'Register a vehicle first', type: 'error' });
      return;
    }

    try {
      await API.post('/fuel', {
        ...form,
        liters: Number(form.liters),
        pricePerLiter: Number(form.pricePerLiter),
        odometer: Number(form.odometer),
      });
      setToast({ message: 'Fuel log saved & odometer synced', type: 'success' });
      setForm(makeForm(form.vehicle));
      loadData();
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Could not save fuel log',
        type: 'error',
      });
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/fuel/${id}`);
      setToast({ message: 'Fuel entry removed', type: 'success' });
      loadData();
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Delete failed',
        type: 'error',
      });
    }
  };

  const logsWithEfficiency = logs.map((log) => {
    const vId = log.vehicle?._id || log.vehicle;
    const sameVehicleLogs = logs
      .filter((item) => (item.vehicle?._id || item.vehicle) === vId)
      .sort((a, b) => Number(a.odometer) - Number(b.odometer));

    const idx = sameVehicleLogs.findIndex((item) => item._id === log._id);
    let kmPerLiter = null;
    if (idx > 0) {
      const prev = sameVehicleLogs[idx - 1];
      const dist = Number(log.odometer) - Number(prev.odometer);
      if (dist > 0 && Number(log.liters) > 0) {
        kmPerLiter = (dist / Number(log.liters)).toFixed(1);
      }
    }
    return { ...log, kmPerLiter };
  });

  const visibleLogs =
    vehicleFilter === 'All'
      ? logsWithEfficiency
      : logsWithEfficiency.filter(
          (l) => (l.vehicle?._id || l.vehicle) === vehicleFilter
        );

  const totalFuelSpend = visibleLogs.reduce(
    (sum, l) => sum + Number(l.totalCost || 0),
    0
  );
  const totalLiters = visibleLogs.reduce(
    (sum, l) => sum + Number(l.liters || 0),
    0
  );
  const validEff = visibleLogs.filter((l) => l.kmPerLiter !== null);
  const numericAvgEff =
    validEff.length > 0
      ? validEff.reduce((s, l) => s + Number(l.kmPerLiter), 0) / validEff.length
      : 15.5;

  const estimatedTotal =
    Number(form.liters || 0) * Number(form.pricePerLiter || 0);

  // Trip simulator calculations
  const simLiters = Number(tripKm || 0) / numericAvgEff;
  const simCost = Math.round(simLiters * Number(tripFuelPrice || 0));
  const simCo2Kg = (simLiters * 2.31).toFixed(1);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Fuel &amp; Trip Cost Intelligence</h1>
          <p className="page-sub">
            Track refueling efficiency (km/L), auto-sync odometers, and simulate trip budgets
          </p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Fuel Spend</span>
            <span className="kpi-icon">⛽</span>
          </div>
          <div className="kpi-val">₹{totalFuelSpend.toLocaleString('en-IN')}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Fuel Volume</span>
            <span className="kpi-icon">🛢️</span>
          </div>
          <div className="kpi-val">{totalLiters.toFixed(1)} L</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Fleet Mileage</span>
            <span className="kpi-icon">⚡</span>
          </div>
          <div className="kpi-val">
            {validEff.length > 0 ? `${numericAvgEff.toFixed(1)} km/L` : '15.5 km/L (Est)'}
          </div>
        </div>
      </div>

      {/* Interactive Trip Cost Simulator */}
      <div className="card">
        <div className="card-head">
          <span className="card-title">Interactive Trip Fuel &amp; CO₂ Estimator</span>
          <span className="role-pill mono">
            Using {numericAvgEff.toFixed(1)} km/L
          </span>
        </div>
        <div className="kpi-grid" style={{ marginBottom: 0 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Planned Trip Distance (km)</label>
            <input
              type="number"
              min="1"
              value={tripKm}
              onChange={(e) => setTripKm(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Fuel Rate (₹ / Liter)</label>
            <input
              type="number"
              min="1"
              value={tripFuelPrice}
              onChange={(e) => setTripFuelPrice(e.target.value)}
            />
          </div>
          <div className="mini-metric">
            <div className="kpi-label">Estimated Fuel &amp; Cost</div>
            <div className="kpi-val mono" style={{ fontSize: '1.35rem' }}>
              ₹{simCost.toLocaleString('en-IN')} ({simLiters.toFixed(1)} L)
            </div>
            <div className="kpi-foot">Est. footprint: {simCo2Kg} kg CO₂</div>
          </div>
        </div>
      </div>

      <div className="split-layout">
        <div className="card">
          <div className="card-head">
            <span className="card-title">Log Refuel Entry</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Vehicle</label>
              <select
                name="vehicle"
                value={form.vehicle}
                onChange={handleChange}
                required
              >
                <option value="">Select vehicle</option>
                {vehicles.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.make} {v.model} ({v.licensePlate})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Fuel Volume (Liters)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                name="liters"
                placeholder="e.g., 32.5"
                value={form.liters}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Price per Liter (₹)</label>
              <input
                type="number"
                step="0.01"
                min="1"
                name="pricePerLiter"
                placeholder="e.g., 102.50"
                value={form.pricePerLiter}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Odometer Reading (km)</label>
              <input
                type="number"
                min="0"
                name="odometer"
                placeholder="e.g., 20130"
                value={form.odometer}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Fuel Station</label>
              <input
                name="station"
                placeholder="e.g., Shell Highway Pump"
                value={form.station}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <p className="page-sub" style={{ marginBottom: '0.85rem' }}>
              Calculated Total:{' '}
              <strong className="mono">
                ₹{Math.round(estimatedTotal).toLocaleString('en-IN')}
              </strong>
            </p>

            <button type="submit" className="btn btn-primary btn-full">
              + Save Fuel Log
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-head">
            <span className="card-title">Refuel History ({visibleLogs.length})</span>
            <select
              value={vehicleFilter}
              onChange={(e) => setVehicleFilter(e.target.value)}
              style={{ maxWidth: '210px', padding: '0.45rem 0.7rem' }}
            >
              <option value="All">All Vehicles</option>
              {vehicles.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.make} {v.model}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="spinner" />
          ) : visibleLogs.length === 0 ? (
            <p className="page-sub">No fuel entries logged yet.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Volume &amp; Price</th>
                    <th>Odometer</th>
                    <th>Efficiency</th>
                    <th>Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleLogs.map((l) => (
                    <tr key={l._id}>
                      <td>
                        <strong>
                          {l.vehicle ? `${l.vehicle.make} ${l.vehicle.model}` : 'Vehicle'}
                        </strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {l.station || 'Fuel Station'} •{' '}
                          {l.date ? new Date(l.date).toLocaleDateString() : '-'}
                        </div>
                      </td>
                      <td className="mono">
                        {Number(l.liters).toFixed(1)} L @ ₹{l.pricePerLiter}
                      </td>
                      <td className="mono">
                        {Number(l.odometer).toLocaleString('en-IN')} km
                      </td>
                      <td>
                        {l.kmPerLiter ? (
                          <span className="badge badge-completed">{l.kmPerLiter} km/L</span>
                        ) : (
                          <span className="page-sub">Baseline</span>
                        )}
                      </td>
                      <td className="mono">
                        ₹{Number(l.totalCost || 0).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => handleDelete(l._id)}
                          className="btn btn-danger btn-sm"
                        >
                          Delete
                        </button>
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

export default FuelLogs;