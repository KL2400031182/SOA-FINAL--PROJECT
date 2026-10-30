import React, { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import API from '../api/axios';
import { Users, DollarSign, Wrench, Shield, CheckCircle } from 'lucide-react';

export const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminPortalData();
  }, []);

  const fetchAdminPortalData = async () => {
    try {
      setLoading(true);
      const [uRes, iRes] = await Promise.all([
        API.get('/auth/users'),
        API.get('/billing/invoices'),
      ]);
      setUsers(uRes.data || []);
      setInvoices(iRes.data || []);
    } catch (err) {
      console.error('Failed to load admin portal:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = invoices
    .filter((i) => i.paymentStatus === 'PAID')
    .reduce((sum, i) => sum + (i.totalAmount || 0), 0);

  return (
    <div>
      <Header title="Administrator Management Portal" />

      <div className="grid-stats">
        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Total Registered Users</span>
            <Users color="var(--accent-primary)" size={24} />
          </div>
          <span className="stat-value">{users.length}</span>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Total Garage Revenue</span>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-success)' }}>₹</span>
          </div>
          <span className="stat-value">₹{Number(totalRevenue).toLocaleString('en-IN')}</span>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Active Service Bays</span>
            <Wrench color="var(--accent-warning)" size={24} />
          </div>
          <span className="stat-value">4 Bays Operational</span>
        </div>
      </div>

      <div className="glass-panel">
        <div className="panel-header">
          <h3>Platform User Management</h3>
        </div>

        {loading ? (
          <p>Loading users...</p>
        ) : (
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 700 }}>#{u.id}</td>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || 'N/A'}</td>
                    <td><span className="role-tag">{u.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
