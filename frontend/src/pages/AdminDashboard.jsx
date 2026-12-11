import React, { useEffect, useState } from 'react';
import API from '../components/api';
import Toast from '../components/Toast';

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [services, setServices] = useState([]);
  const [fuelLogs, setFuelLogs] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const loadAll = async () => {
    try {
      const [uRes, vRes, sRes, fRes] = await Promise.allSettled([
        API.get('/auth/users'),
        API.get('/vehicles'),
        API.get('/services'),
        API.get('/fuel'),
      ]);

      if (uRes.status === 'fulfilled') {
        setUsers(Array.isArray(uRes.value.data) ? uRes.value.data : []);
      }
      if (vRes.status === 'fulfilled') {
        setVehicles(Array.isArray(vRes.value.data) ? vRes.value.data : []);
      }
      if (sRes.status === 'fulfilled') {
        setServices(Array.isArray(sRes.value.data) ? sRes.value.data : []);
      }
      if (fRes.status === 'fulfilled') {
        setFuelLogs(Array.isArray(fRes.value.data) ? fRes.value.data : []);
      }

      const firstError = [uRes, vRes, sRes, fRes].find(
        (r) => r.status === 'rejected'
      );
      if (firstError) {
        const msg =
          firstError.reason?.response?.data?.message ||
          firstError.reason?.message ||
          'Some admin data could not be loaded';
        setToast({ message: msg, type: 'error' });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handlePatchService = async (serviceId, patch) => {
    try {
      await API.put(`/services/${serviceId}`, patch);
      setToast({ message: 'Work order updated', type: 'success' });
      loadAll();
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Update failed',
        type: 'error',
      });
    }
  };

  if (loading) return <div className="spinner" />;

  const serviceSpend = services.reduce((sum, s) => sum + Number(s.cost || 0), 0);
  const fuelSpend = fuelLogs.reduce((sum, f) => sum + Number(f.totalCost || 0), 0);
  const platformSpend = serviceSpend + fuelSpend;

  const filteredServices = services.filter((s) =>
    `${s.serviceType} ${s.serviceBay || ''} ${s.vehicle?.make || ''} ${s.vehicle?.model || ''} ${s.user?.name || ''}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Command Center</h1>
          <p className="page-sub">
            Platform-wide accounts, fleet vehicles, service bays, and work orders
          </p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Registered Users</div>
          <div className="kpi-val">{users.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Fleet Vehicles</div>
          <div className="kpi-val">{vehicles.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Work Orders</div>
          <div className="kpi-val">{services.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Platform Spend</div>
          <div className="kpi-val">₹{platformSpend.toLocaleString('en-IN')}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <span className="card-title">All Service Work Orders ({filteredServices.length})</span>
          <input
            type="text"
            placeholder="Search owner, bay, vehicle..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ maxWidth: '250px' }}
          />
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Owner</th>
                <th>Vehicle</th>
                <th>Service</th>
                <th>Bay</th>
                <th>Cost</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredServices.map((s) => (
                <tr key={s._id}>
                  <td>{s.user?.name || 'Owner'}</td>
                  <td>
                    {s.vehicle ? `${s.vehicle.make} ${s.vehicle.model}` : 'Vehicle'}
                  </td>
                  <td>{s.serviceType}</td>
                  <td>
                    <select
                      value={s.serviceBay || 'Bay 1 - General'}
                      onChange={(e) =>
                        handlePatchService(s._id, { serviceBay: e.target.value })
                      }
                      style={{ maxWidth: '175px', padding: '0.35rem 0.55rem' }}
                    >
                      <option value="Bay 1 - General">Bay 1 - General</option>
                      <option value="Bay 2 - Diagnostics">Bay 2 - Diagnostics</option>
                      <option value="Bay 3 - Engine & AC">Bay 3 - Engine &amp; AC</option>
                    </select>
                  </td>
                  <td>₹{Number(s.cost || 0).toLocaleString('en-IN')}</td>
                  <td>
                    <select
                      value={s.status}
                      onChange={(e) =>
                        handlePatchService(s._id, { status: e.target.value })
                      }
                      style={{ maxWidth: '145px', padding: '0.35rem 0.55rem' }}
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <span className="card-title">Registered Accounts ({users.length})</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className="role-pill">{u.role}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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

export default AdminDashboard;