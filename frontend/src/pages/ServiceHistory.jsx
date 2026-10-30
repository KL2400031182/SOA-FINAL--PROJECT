import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { 
  History, 
  Calendar, 
  Wrench, 
  CheckCircle, 
  XCircle, 
  RotateCcw, 
  AlertCircle, 
  Filter, 
  PlusCircle, 
  Layers,
  ArrowRight
} from 'lucide-react';

export const ServiceHistory = () => {
  const { user } = useContext(AuthContext);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL'); // 'ALL' | 'SUCCESS' | 'FAILED'

  useEffect(() => {
    fetchRecords();
  }, [user]);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const res = await API.get('/records');
      setRecords(res.data || []);
    } catch (err) {
      console.error('Failed to fetch service history records:', err);
    } finally {
      setLoading(false);
    }
  };

  const successfulRecords = records.filter(
    (r) => r.status === 'CONFIRMED' || r.status === 'COMPLETED' || r.status === 'PAID'
  );
  const failedRecords = records.filter(
    (r) => r.status === 'PAYMENT_FAILED' || r.status === 'EXPIRED' || r.status === 'CANCELLED'
  );

  const filteredRecords = records.filter((r) => {
    if (activeFilter === 'SUCCESS') {
      return r.status === 'CONFIRMED' || r.status === 'COMPLETED' || r.status === 'PAID';
    }
    if (activeFilter === 'FAILED') {
      return r.status === 'PAYMENT_FAILED' || r.status === 'EXPIRED' || r.status === 'CANCELLED';
    }
    return true;
  });

  return (
    <div>
      <Header title="Vehicle Service & Repair History" />

      {/* Overview Metric Cards */}
      <div className="grid-metrics" style={{ marginBottom: '2rem' }}>
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Total Service Logs</span>
            <div className="metric-icon" style={{ background: 'var(--accent-blue-subtle)', color: 'var(--accent-primary)' }}>
              <History size={20} />
            </div>
          </div>
          <div className="metric-value">{records.length}</div>
          <div className="metric-footer" style={{ color: 'var(--text-secondary)' }}>
            All garage bookings and payment attempts
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Successful & Confirmed</span>
            <div className="metric-icon" style={{ background: '#ecfdf5', color: '#047857' }}>
              <CheckCircle size={20} />
            </div>
          </div>
          <div className="metric-value" style={{ color: 'var(--accent-success)' }}>
            {successfulRecords.length}
          </div>
          <div className="metric-footer" style={{ color: 'var(--accent-success)' }}>
            ✓ Cleared services & reserved bays
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Failed / Timeout Sessions</span>
            <div className="metric-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>
              <XCircle size={20} />
            </div>
          </div>
          <div className="metric-value" style={{ color: failedRecords.length > 0 ? 'var(--accent-danger)' : 'var(--text-muted)' }}>
            {failedRecords.length}
          </div>
          <div className="metric-footer" style={{ color: failedRecords.length > 0 ? 'var(--accent-danger)' : 'var(--text-secondary)' }}>
            {failedRecords.length > 0 ? '2:50 timer expired / payment cancelled' : 'Zero failed attempts'}
          </div>
        </div>
      </div>

      {/* Main Service History Table with Filter Pills */}
      <div className="glass-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Service Logs & Payment Attempts ({filteredRecords.length})</h3>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Tracking successful bookings as well as timed-out and failed payment attempts
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: '0.4rem', background: 'var(--bg-primary)', padding: '0.35rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <button
                type="button"
                onClick={() => setActiveFilter('ALL')}
                style={{
                  border: 'none',
                  background: activeFilter === 'ALL' ? '#ffffff' : 'transparent',
                  color: activeFilter === 'ALL' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  padding: '0.35rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  boxShadow: activeFilter === 'ALL' ? 'var(--shadow-sm)' : 'none'
                }}
              >
                All Logs ({records.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter('SUCCESS')}
                style={{
                  border: 'none',
                  background: activeFilter === 'SUCCESS' ? '#ffffff' : 'transparent',
                  color: activeFilter === 'SUCCESS' ? 'var(--accent-success)' : 'var(--text-secondary)',
                  padding: '0.35rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  boxShadow: activeFilter === 'SUCCESS' ? 'var(--shadow-sm)' : 'none'
                }}
              >
                ✓ Successful ({successfulRecords.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter('FAILED')}
                style={{
                  border: 'none',
                  background: activeFilter === 'FAILED' ? '#ffffff' : 'transparent',
                  color: activeFilter === 'FAILED' ? 'var(--accent-danger)' : 'var(--text-secondary)',
                  padding: '0.35rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  boxShadow: activeFilter === 'FAILED' ? 'var(--shadow-sm)' : 'none'
                }}
              >
                ✕ Failed ({failedRecords.length})
              </button>
            </div>

            <Link to="/book-service" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
              <PlusCircle size={16} /> Book New Service
            </Link>
          </div>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)', padding: '1rem 0' }}>Loading service history logs...</p>
        ) : filteredRecords.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <History size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>No Service Records Matching "{activeFilter}"</h4>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '420px', margin: '0 auto 1.5rem', fontSize: '0.9rem' }}>
              When you book a service bay or initiate a payment session, your confirmed and failed records will be registered here.
            </p>
            <Link to="/book-service" className="btn btn-primary">
              Book a Service Bay
            </Link>
          </div>
        ) : (
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Log ID</th>
                  <th>Vehicle</th>
                  <th>Service Type</th>
                  <th>Date</th>
                  <th>Description / Payment Details</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((r) => {
                  const isSuccess = r.status === 'CONFIRMED' || r.status === 'COMPLETED' || r.status === 'PAID';
                  const isFailed = r.status === 'PAYMENT_FAILED' || r.status === 'EXPIRED' || r.status === 'CANCELLED';

                  return (
                    <tr key={r.id} style={{ background: isFailed ? '#fff5f5' : 'transparent' }}>
                      <td style={{ fontWeight: 700 }}>#{r.id}</td>
                      <td>Vehicle #{r.vehicleId}</td>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {r.serviceType}
                      </td>
                      <td>{r.serviceDate}</td>
                      <td style={{ fontSize: '0.825rem', color: isFailed ? '#b91c1c' : 'var(--text-secondary)', maxWidth: '320px' }}>
                        {r.description || r.technicianNotes || 'Standard service log'}
                      </td>
                      <td>
                        <span
                          className="status-badge"
                          style={{
                            background: isSuccess ? '#ecfdf5' : '#fef2f2',
                            color: isSuccess ? '#047857' : '#b91c1c',
                            border: `1px solid ${isSuccess ? '#a7f3d0' : '#fecaca'}`,
                            fontWeight: 700
                          }}
                        >
                          {isSuccess ? '✓ ' + r.status : '✕ ' + r.status}
                        </span>
                      </td>
                      <td>
                        {isFailed ? (
                          <Link
                            to="/book-service"
                            className="btn btn-primary"
                            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', background: 'var(--accent-primary)' }}
                          >
                            <RotateCcw size={14} /> Retry Booking
                          </Link>
                        ) : (
                          <Link
                            to="/appointments"
                            className="btn btn-secondary"
                            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                          >
                            View Appt
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
