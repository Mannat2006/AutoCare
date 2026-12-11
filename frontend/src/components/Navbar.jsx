import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to={token ? (user?.role === 'admin' ? '/admin' : '/dashboard') : '/'} className="navbar-brand">
        <span className="brand-badge">AC</span>
        <span>AutoCare</span>
      </Link>

      <div className="navbar-links">
        {token ? (
          <>
            {user?.role === 'admin' ? (
              <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Admin Panel
              </NavLink>
            ) : (
              <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Dashboard
              </NavLink>
            )}
            <NavLink to="/vehicles" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Vehicles
            </NavLink>
            <NavLink to="/services" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Services
            </NavLink>

            <span className="user-pill">
              {user?.name} ({user?.role})
            </span>

            <button onClick={handleLogout} className="btn btn-danger" style={{ marginLeft: '0.5rem' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Login
            </NavLink>
            <Link to="/register" className="btn btn-primary btn-sm" style={{ marginLeft: '0.4rem' }}>
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;