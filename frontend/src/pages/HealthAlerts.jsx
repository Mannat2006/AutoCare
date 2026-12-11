import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../components/api';
import Toast from '../components/Toast';

const SERVICE_INTERVAL_KM = 10000;

function HealthAlerts() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingId, setBookingId] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const load = async () => {
    try {
      const [vRes, sRes] = await Promise.all([
        API.get('/vehicles'),
        API.get('/services'),
      ]);
      setVehicles(Array.isArray(vRes.data) ? vRes.data : []);
      setServices(Array.isArray(sRes.data) ? sRes.data : []);
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to compute vehicle health',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleBookService = async (vehicle) => {
    setBookingId(vehicle._id);
    try {
      await API.post('/services', {
        vehicle: vehicle._id,
        serviceType: 'Scheduled Periodic Inspection & Oil Service',
        cost: 3800,
        date: new Date().toISOString().split('T')[0],
        status: 'Scheduled',
        serviceBay: 'Bay 2 - Diagnostics',
        technician: 'Lead Service Advisor',
        notes: `Booked from Health Diagnostics at ${Number(vehicle.mileage || 0).toLocaleString('en-IN')} km`,
      });
      setToast({
        message: `Service scheduled for ${vehicle.make} ${vehicle.model}`,
        type: 'success',
      });
      setTimeout(() => navigate('/services'), 650);
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Could not schedule service',
        type: 'error',
      });
    } finally {
      setBookingId('');
    }
  };

  if (loading) return <div className="spinner" />;

  const items = vehicles.map((v) => {
    const mileage = Number(v.mileage || 0);
    const remainder = mileage % SERVICE_INTERVAL_KM;
    const kmRemaining =
      remainder === 0 && mileage > 0 ? 0 : SERVICE_INTERVAL_KM - remainder;
    const healthScore = Math.max(
      18,
      Math.round((kmRemaining / SERVICE_INTERVAL_KM) * 100)
    );
    const vehicleServiceCount = services.filter(
      (s) => (s.vehicle?._id || s.vehicle) === v._id
    ).length;

    let state = 'Optimal Health';
    let badge = 'badge-completed';
    let ringColor = '#10b981';

    if (kmRemaining <= 1000) {
      state = 'Service Due Soon';
      badge = 'badge-progress';
      ringColor = '#f59e0b';
    } else if (mileage >= SERVICE_INTERVAL_KM && vehicleServiceCount === 0) {
      state = 'Inspection Recommended';
      badge = 'badge-scheduled';
      ringColor = '#8b5cf6';
    }

    return {
      ...v,
      mileage,
      kmRemaining,
      healthScore,
      ringColor,
      vehicleServiceCount,
      state,
      badge,
    };
  });

  const radius = 32;
  const circ = 2 * Math.PI * radius;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Health &amp; Predictive Diagnostics</h1>
          <p className="page-sub">
            Live 10,000 km interval scoring with one-click workshop scheduling
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="card">
          <p className="page-sub">
            No vehicles found. Add a vehicle in Fleet Vehicles first.
          </p>
        </div>
      ) : (
        <div className="kpi-grid">
          {items.map((v) => {
            const dash = (v.healthScore / 100) * circ;
            return (
              <div className="card" key={v._id} style={{ marginBottom: 0 }}>
                <div className="card-head">
                  <div>
                    <h3 style={{ fontSize: '1.12rem' }}>
                      {v.make} {v.model} ({v.year})
                    </h3>
                    <span className="plate" style={{ marginTop: '0.35rem' }}>
                      {v.licensePlate}
                    </span>
                  </div>

                  <svg width="78" height="78" viewBox="0 0 78 78">
                    <circle
                      cx="39"
                      cy="39"
                      r={radius}
                      fill="none"
                      stroke="var(--bg-elevated)"
                      strokeWidth="7"
                    />
                    <circle
                      cx="39"
                      cy="39"
                      r={radius}
                      fill="none"
                      stroke={v.ringColor}
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeDasharray={`${dash} ${circ}`}
                      transform="rotate(-90 39 39)"
                    />
                    <text
                      x="39"
                      y="43"
                      textAnchor="middle"
                      fill="var(--text-primary)"
                      fontSize="13"
                      fontWeight="800"
                    >
                      {v.healthScore}%
                    </text>
                  </svg>
                </div>

                <div style={{ marginBottom: '0.85rem' }}>
                  <span className={`badge ${v.badge}`}>{v.state}</span>
                </div>

                <div className="form-group">
                  <div className="status-meta">
                    <span>Current Odometer</span>
                    <strong className="mono">
                      {v.mileage.toLocaleString('en-IN')} km
                    </strong>
                  </div>
                  <div className="status-meta">
                    <span>Next Service Window</span>
                    <strong className="mono">
                      {v.kmRemaining.toLocaleString('en-IN')} km left
                    </strong>
                  </div>
                  <div className="status-meta">
                    <span>Completed Logs</span>
                    <strong className="mono">{v.vehicleServiceCount}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={bookingId === v._id}
                  onClick={() => handleBookService(v)}
                  className="btn btn-primary btn-full btn-sm"
                >
                  {bookingId === v._id ? 'Scheduling...' : '+ Book Due Service'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}

export default HealthAlerts;