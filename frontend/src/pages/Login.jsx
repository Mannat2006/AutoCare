import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../components/api';

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await API.post('/auth/login', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate(res.data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <span className="hero-pill">Welcome Back</span>
        <h2 className="page-title" style={{ fontSize: '1.6rem', marginBottom: '0.3rem' }}>
          Sign in to AutoCare
        </h2>
        <p className="page-subtitle" style={{ marginBottom: '1.4rem' }}>
          Access your fleet telemetry and service logs
        </p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Sign In
          </button>
        </form>

        <p className="page-subtitle" style={{ marginTop: '1.2rem', textAlign: 'center' }}>
          New to AutoCare?{' '}
          <Link to="/register" style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;