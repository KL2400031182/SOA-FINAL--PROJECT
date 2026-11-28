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

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await API.delete(`/bookings/appointments/${id}`);
      fetchAppointments();
    } catch (err) {
      alert('Failed to cancel appointment.');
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
                    </td>
                    <td>
                      {a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && (
                        <button onClick={() => handleCancel(a.id)} className="btn btn-danger" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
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
    </div>
  );
};
