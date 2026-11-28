import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { Calendar, Filter, Clock, Wrench, XCircle } from 'lucide-react';

export const Appointments = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const PRESET_REASONS = [
    'Required spare parts are currently out of stock',
    'Assigned technician is unexpectedly unavailable',
    'Service bay is undergoing urgent maintenance',
    'Schedule conflict — bay capacity reached'
  ];

  useEffect(() => {
    fetchAppointments();
  }, [user, filterDate]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const isCustomer = user?.role === 'CUSTOMER';
      const url = isCustomer 
        ? `/bookings/appointments/customer/${user.id}` 
        : (filterDate ? `/bookings/appointments?date=${filterDate}` : '/bookings/appointments');
      const res = await API.get(url);
      let data = res.data || [];
      if (isCustomer && filterDate) {
        data = data.filter((a) => a.serviceDate === filterDate);
      }
      setAppointments(data);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  const openCancelModal = (appt) => {
    setCancelTarget(appt);
    setCancelReason('');
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!cancelTarget || !cancelReason.trim()) return;
    setCancelling(true);
    try {
      const actor = user?.role === 'CUSTOMER' ? 'customer' : `our technician (${user?.name || 'Service Team'})`;
      const politeNote =
        user?.role === 'CUSTOMER'
          ? `[CANCELLED_BY_CUSTOMER] Cancelled by customer. Reason: ${cancelReason.trim()}`
          : `[CANCELLED_BY_TECH] We sincerely apologize for the inconvenience. Your appointment was respectfully cancelled by ${actor} due to: ${cancelReason.trim()}. Please feel free to reschedule at your earliest convenience.`;

      await API.put(
        `/bookings/appointments/${cancelTarget.id}/status`,
        null,
        { params: { status: 'CANCELLED', notes: politeNote } }
      );
      setCancelTarget(null);
      setCancelReason('');
      fetchAppointments();
    } catch (err) {
      alert('Failed to cancel appointment.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div>
      <Header title="Service Appointments" />

      <div className="glass-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <h3>Scheduled Appointments ({appointments.length})</h3>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Filter size={16} color="var(--text-secondary)" />
              <input
                type="date"
                className="form-input"
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
              />
              {filterDate && (
                <button onClick={() => setFilterDate('')} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                  Clear Filter
                </button>
              )}
            </div>

            {user?.role === 'CUSTOMER' && (
              <Link to="/book-service" className="btn btn-primary">
                <Calendar size={18} /> Book Appointment
              </Link>
            )}
          </div>
        </div>

        {loading ? (
          <p>Loading appointments...</p>
        ) : appointments.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No appointments found.</p>
        ) : (
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Appt ID</th>
                  <th>Service Type</th>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Service Bay</th>
                  <th>Technician</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 700 }}>#{a.id}</td>
                    <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{a.serviceType}</td>
                    <td>{a.serviceDate}</td>
                    <td>{a.startTime} - {a.endTime}</td>
                    <td>{a.serviceBay}</td>
                    <td>{a.technicianId ? `Tech #${a.technicianId}` : 'Unassigned'}</td>
                    <td>
                      <span className={`status-badge status-${a.status}`}>{a.status}</span>
                      {a.notes && a.notes.includes('[WAITING:') && (
                        <div style={{ marginTop: '0.35rem', fontSize: '0.75rem', color: '#c2410c', background: '#fff7ed', padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid #fed7aa' }}>
                          ⏳ {a.notes.replace(/\[WAITING:\s*(.*?)\]/, '$1')}
                        </div>
                      )}
                      {a.status === 'CANCELLED' && a.notes && (
                        <div style={{ marginTop: '0.35rem', fontSize: '0.75rem', color: '#b91c1c', background: '#fef2f2', padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid #fecaca', maxWidth: '240px' }}>
                          {a.notes.replace('[CANCELLED_BY_TECH] ', '').replace('[CANCELLED_BY_CUSTOMER] ', '')}
                        </div>
                      )}
                    </td>
                    <td>
                      {a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && (
                        <button onClick={() => openCancelModal(a)} className="btn btn-danger" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                          <XCircle size={14} /> Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Cancel Reason Modal */}
      {cancelTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}
        >
          <div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: '480px',
              background: '#ffffff',
              padding: '1.75rem',
              borderRadius: 'var(--radius-lg)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.2)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
              <XCircle size={22} color="#dc2626" />
              <h3 style={{ margin: 0, color: '#0f172a' }}>Cancel Appointment #{cancelTarget.id}</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '1rem' }}>
              Service: <strong>{cancelTarget.serviceType}</strong> ({cancelTarget.serviceDate})
              <br />
              Please enter a polite reason. This message will be shown directly to the customer in their Service History.
            </p>

            <form onSubmit={handleConfirmCancel}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.85rem' }}>
                {PRESET_REASONS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCancelReason(preset)}
                    style={{
                      fontSize: '0.75rem',
                      padding: '0.3rem 0.6rem',
                      borderRadius: '999px',
                      border: cancelReason === preset ? '1px solid #dc2626' : '1px solid #cbd5e1',
                      background: cancelReason === preset ? '#fef2f2' : '#f8fafc',
                      color: cancelReason === preset ? '#b91c1c' : '#334155',
                      cursor: 'pointer'
                    }}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <label className="form-label" style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>
                Why are you cancelling this appointment? *
              </label>
              <textarea
                className="form-input"
                rows={3}
                required
                placeholder="e.g., Required brake pads are out of stock until tomorrow..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                style={{ width: '100%', resize: 'vertical', marginBottom: '1.1rem' }}
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <button
                  type="button"
                  onClick={() => setCancelTarget(null)}
                  className="btn btn-secondary"
                  disabled={cancelling}
                >
                  Keep Appointment
                </button>
                <button
                  type="submit"
                  className="btn btn-danger"
                  disabled={cancelling || !cancelReason.trim()}
                >
                  <XCircle size={15} /> {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
