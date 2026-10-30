import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Home } from 'lucide-react';

export const NotFound = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', textAlign: 'center' }}>
      <div className="glass-panel" style={{ padding: '3rem', maxWidth: '500px' }}>
        <AlertTriangle size={64} color="var(--accent-warning)" style={{ marginBottom: '1rem' }} />
        <h1 style={{ fontSize: '4rem', fontWeight: 800, color: 'var(--accent-primary)' }}>404</h1>
        <h2>Page Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 2rem 0' }}>
          The requested garage service route does not exist.
        </p>
        <Link to="/dashboard" className="btn btn-primary" style={{ justifyContent: 'center' }}>
          <Home size={18} />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    </div>
  );
};
