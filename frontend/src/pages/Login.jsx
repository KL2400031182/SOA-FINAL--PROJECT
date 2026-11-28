import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Wrench, LogIn, AlertCircle, Shield, User } from 'lucide-react';

export const Login = () => {
  const [role, setRole] = useState('CUSTOMER');
  const [email, setEmail] = useState('customer@precisionauto.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const demoAccounts = {
    CUSTOMER: { email: 'customer@precisionauto.com', password: 'password123' },
    TECHNICIAN: { email: 'tech@precisionauto.com', password: 'password123' },
    ADMIN: { email: 'admin@precisionauto.com', password: 'password123' },
  };

  const roleConfigs = [
    { id: 'CUSTOMER', label: 'Customer', icon: User },
    { id: 'TECHNICIAN', label: 'Technician', icon: Wrench },
    { id: 'ADMIN', label: 'Admin', icon: Shield },
  ];

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
    setError('');
    setEmail(demoAccounts[selectedRole].email);
    setPassword(demoAccounts[selectedRole].password);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await login(email, password);
      if (data?.role === 'ADMIN') {
        navigate('/admin-dashboard');
      } else if (data?.role === 'TECHNICIAN') {
        navigate('/technician-dashboard');
      } else {
        navigate('/book-service');
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        (err.code === 'ERR_NETWORK'
          ? 'Network Error: Cannot connect to API Gateway. Please check connection.'
          : (err.response?.status === 401 ? 'Invalid email or password.' : (err.message || 'Invalid credentials or login failed.')));
      setError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '1.5rem 1rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '460px', margin: 0, boxShadow: 'var(--shadow-lg)' }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              display: 'inline-flex',
              background: 'var(--accent-blue-subtle)',
              border: '1px solid var(--accent-blue-border)',
              padding: '0.85rem',
              borderRadius: '50%',
              color: 'var(--accent-primary)',
              marginBottom: '0.75rem',
            }}
          >
            <Wrench size={32} />
          </div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-primary)' }}>PrecisionAuto Care</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Multi-Role Secure Access Portal
          </p>
        </div>

        {/* 3 Roles Switcher Tabs */}
        <div className="role-tabs" aria-label="Select Login Role">
          {roleConfigs.map((r) => {
            const Icon = r.icon;
            const isActive = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                className={`role-tab ${isActive ? 'active' : ''}`}
                onClick={() => handleRoleSelect(r.id)}
              >
                <Icon size={16} />
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="alert-error" style={{ marginBottom: '1.25rem', padding: '0.75rem 1rem' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Account Role Dropdown (Synchronized with tabs) */}
          <div className="form-group">
            <label className="form-label">Account Role</label>
            <select
              name="role"
              className="form-select"
              value={role}
              onChange={(e) => handleRoleSelect(e.target.value)}
            >
              <option value="CUSTOMER">Customer Portal</option>
              <option value="TECHNICIAN">Technician Portal</option>
              <option value="ADMIN">System Admin Portal</option>
            </select>
          </div>

          {/* Email Address */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder={demoAccounts[role].email}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: '1.25rem', padding: '0.85rem' }}
            disabled={submitting}
          >
            <LogIn size={20} />
            <span>{submitting ? 'Authenticating...' : `Sign In as ${roleConfigs.find((r) => r.id === role)?.label}`}</span>
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none' }}>
            Register Now
          </Link>
        </div>
      </div>
    </div>
  );
};
