import React, { useEffect, useState } from 'react';
import API from '../components/api';
import Toast from '../components/Toast';

const emptyForm = {
  make: '',
  model: '',
  year: '',
  licensePlate: '',
  mileage: '',
};

function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchVehicles = async () => {
    try {
      const res = await API.get('/vehicles');
      setVehicles(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to load vehicles',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Number(form.mileage) < 0) {
      setToast({ message: 'Mileage cannot be negative', type: 'error' });
      return;
    }

    const payload = {
      ...form,
      year: Number(form.year),
      mileage: Number(form.mileage),
    };

    try {
      if (editingId) {
        await API.put(`/vehicles/${editingId}`, payload);
        setToast({ message: 'Vehicle updated successfully', type: 'success' });
      } else {
        await API.post('/vehicles', payload);
        setToast({ message: 'Vehicle registered successfully', type: 'success' });
      }
      resetForm();
      fetchVehicles();
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Could not save vehicle',
        type: 'error',
      });
    }
  };

  const startEdit = (v) => {
    setEditingId(v._id);
    setForm({
      make: v.make,
      model: v.model,
      year: v.year,
      licensePlate: v.licensePlate,
      mileage: v.mileage,
    });
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/vehicles/${id}`);
      if (editingId === id) resetForm();
      setToast({ message: 'Vehicle removed', type: 'success' });
      fetchVehicles();
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Delete failed',
        type: 'error',
      });
    }
  };

  const visibleVehicles = vehicles
    .filter((v) =>
      `${v.make} ${v.model} ${v.licensePlate}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'mileage-high') return Number(b.mileage) - Number(a.mileage);
      if (sortBy === 'year-new') return Number(b.year) - Number(a.year);
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Vehicle Fleet</h1>
          <p className="page-sub">Register, update, search, and sort fleet vehicles</p>
        </div>
      </div>

      <div className="split-layout">
        <div className="card">
          <div className="card-head">
            <span className="card-title">
              {editingId ? 'Edit Vehicle Details' : 'Register Vehicle'}
            </span>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn btn-ghost btn-sm">
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Make</label>
              <input
                name="make"
                placeholder="e.g., Hyundai, Honda, Tata"
                value={form.make}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Model</label>
              <input
                name="model"
                placeholder="e.g., Creta, City, Nexon"
                value={form.model}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Manufacture Year</label>
              <input
                type="number"
                name="year"
                min="1980"
                max="2026"
                placeholder="2023"
                value={form.year}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>License Plate</label>
              <input
                name="licensePlate"
                placeholder="KA03MN4589"
                value={form.licensePlate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Odometer Mileage (km)</label>
              <input
                type="number"
                name="mileage"
                min="0"
                placeholder="18500"
                value={form.mileage}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              {editingId ? 'Save Changes' : '+ Register Vehicle'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-head">
            <span className="card-title">Vehicles ({visibleVehicles.length})</span>
            <div className="toolbar">
              <input
                type="text"
                placeholder="Search make, model, plate..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: '195px', padding: '0.45rem 0.7rem' }}
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ width: '155px', padding: '0.45rem 0.7rem' }}
              >
                <option value="newest">Sort: Newest</option>
                <option value="mileage-high">Mileage: High-Low</option>
                <option value="year-new">Year: Newest</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="spinner" />
          ) : visibleVehicles.length === 0 ? (
            <p className="page-sub">No vehicles match your current view.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Year</th>
                    <th>Plate</th>
                    <th>Mileage</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleVehicles.map((v) => (
                    <tr key={v._id}>
                      <td>
                        <strong>{v.make}</strong> {v.model}
                      </td>
                      <td>{v.year}</td>
                      <td>
                        <span className="plate">{v.licensePlate}</span>
                      </td>
                      <td>{Number(v.mileage || 0).toLocaleString('en-IN')} km</td>
                      <td>
                        <div className="toolbar">
                          <button
                            type="button"
                            onClick={() => startEdit(v)}
                            className="btn btn-ghost btn-sm"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(v._id)}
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

export default Vehicles;