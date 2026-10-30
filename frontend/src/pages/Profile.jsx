import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { User, Mail, Phone, Shield } from 'lucide-react';
import customerBg from '../assets/customer-profile-bg.png';

export const Profile = () => {
  const { user } = useContext(AuthContext);

  if (!user) return null;

  const isCustomer = !user.role || user.role === 'CUSTOMER';

  return (
    <div className={isCustomer ? 'profile-page-wrapper' : ''}>
      {isCustomer && (
        <div
          className="customer-profile-bg-layer"
          style={{ backgroundImage: `url(${customerBg})` }}
        />
      )}

      <div className={isCustomer ? 'profile-page-content' : ''}>
        <Header title="User Profile & Account" />

        <div
          className={isCustomer ? 'profile-card-glass' : 'glass-panel'}
          style={{ maxWidth: '600px', margin: '1.5rem auto' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
            <div
              style={{
                background: 'var(--accent-blue-subtle)',
                border: '1px solid var(--accent-blue-border)',
                padding: '1.5rem',
                borderRadius: '50%',
                color: 'var(--accent-primary)',
                boxShadow: '0 4px 14px rgba(37, 99, 235, 0.12)'
              }}
            >
              <User size={48} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>{user.name}</h2>
              <span className="role-tag" style={{ fontSize: '0.85rem', marginTop: '0.35rem', display: 'inline-block' }}>
                {user.role}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="profile-info-row">
              <Mail color="var(--accent-primary)" size={20} />
              <div>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Email Address</span>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user.email}</p>
              </div>
            </div>

            <div className="profile-info-row">
              <Phone color="var(--accent-primary)" size={20} />
              <div>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Phone Number</span>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user.phone || '+1 800-PRECISION'}</p>
              </div>
            </div>

            <div className="profile-info-row">
              <Shield color="var(--accent-primary)" size={20} />
              <div>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>User ID</span>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Account #{user.id}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

