import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../components/api';
import Toast from '../components/Toast';

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
  });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'error' });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      setToast({ message: 'Password must be at least 6 characters', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const res = await API.post('/auth/register', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate(res.data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Registration failed',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <header className="public-nav">
        <Link to="/" className="brand">
          <span className="brand-mark">AC</span>
          <span>AutoCare</span>
        </Link>
        <Link to="/login" className="btn btn-ghost btn-sm">
          Login
        </Link>
      </header>

      <div className="auth-box">
        <div className="card auth-card">
          <span className="hero-tag">New Account</span>
          <h2 className="page-title" style={{ fontSize: '1.55rem', marginBottom: '0.25rem' }}>
            Create AutoCare Account
          </h2>
          <p className="page-sub" style={{ marginBottom: '1.35rem' }}>
            Register as a Vehicle Owner or Service Admin
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                name="name"
                placeholder="Your full name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Password (min. 6 chars)</label>
              <input
                type="password"
                name="password"
                placeholder="Create a strong password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Role</label>
              <select name="role" value={form.role} onChange={handleChange}>
                <option value="user">User (Vehicle Owner)</option>
                <option value="admin">Admin (Fleet / Service Manager)</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="page-sub" style={{ marginTop: '1.1rem', textAlign: 'center' }}>
            Already registered?{' '}
            <Link to="/login" style={{ color: 'var(--cyan)', fontWeight: 700 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'error' })}
      />
    </div>
  );
}

export default Register;