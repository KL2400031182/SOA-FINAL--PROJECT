import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck } from 'lucide-react';

export const Header = ({ title }) => {
  const { user } = useContext(AuthContext);

  return (
    <header className="top-header">
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{title}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          PrecisionAuto Care Garage Management System
        </p>
      </div>

      {user && (
        <div className="user-badge">
          <ShieldCheck size={18} color="var(--accent-primary)" />
          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.name}</span>
          <span className="role-tag">{user.role}</span>
        </div>
      )}
    </header>
  );
};
