import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import API from '../api/axios';
import { UserCheck, Wrench, CheckCircle, Clock, PlayCircle } from 'lucide-react';

export const TechnicianDashboard = () => {
  const { user } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [completionForm, setCompletionForm] = useState({
    mileage: 45000,
    partsUsed: 'Synthetic Engine Oil 5W30, Oil Filter',
    laborHours: 2.5,
    technicianNotes: 'Vehicle inspected, all systems functioning optimal.',
  });

  useEffect(() => {
    fetchTechnicianAppointments();
  }, [user]);

  const fetchTechnicianAppointments = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/bookings/appointments`);
      setAppointments(res.data || []);
    } catch (err) {
      console.error('Failed to load technician workspace:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartService = async (id) => {
    try {
      await API.put(`/bookings/appointments/${id}/status?status=IN_PROGRESS`);
      fetchTechnicianAppointments();
    } catch (err) {
      alert('Failed to update service status.');
    }
  };

  const handleCompleteService = async (e) => {
    e.preventDefault();
    if (!selectedAppt) return;

    try {
      // 1. Update status to COMPLETED (triggers Booking -> Record -> Billing pipeline)
      await API.put(`/bookings/appointments/${selectedAppt.id}/status?status=COMPLETED&notes=${encodeURIComponent(completionForm.technicianNotes)}`);

      // 2. Also log complete record directly if needed
      await API.post('/records', {
        vehicleId: selectedAppt.vehicleId,
        appointmentId: selectedAppt.id,
        technicianId: user.id,
        serviceDate: selectedAppt.serviceDate,
        mileage: completionForm.mileage,
        serviceType: selectedAppt.serviceType,
        description: `Service completed for appointment #${selectedAppt.id}`,
        partsUsed: completionForm.partsUsed,
        laborHours: completionForm.laborHours,
        technicianNotes: completionForm.technicianNotes,
        status: 'COMPLETED',
      });

      alert(`Service #${selectedAppt.id} completed! Service record created and billing invoice generated.`);
      setSelectedAppt(null);
      fetchTechnicianAppointments();
    } catch (err) {
      alert('Failed to complete service workspace.');
    }
  };

  return (
    <div>
      <Header title="Technician Service Workspace" />

      <div className="glass-panel">
        <div className="panel-header">
          <h3>Garaged Appointments Overview ({appointments.length})</h3>
        </div>

        {loading ? (
          <p>Loading technician workspace...</p>
        ) : appointments.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No assigned appointments found for today.</p>
        ) : (
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Service Type</th>
                  <th>Date & Time</th>
                  <th>Service Bay</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 700 }}>#{a.id}</td>
                    <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{a.serviceType}</td>
                    <td>{a.serviceDate} ({a.startTime})</td>
                    <td>{a.serviceBay}</td>
                    <td><span className={`status-badge status-${a.status}`}>{a.status}</span></td>
                    <td style={{ display: 'flex', gap: '0.5rem' }}>
                      {a.status === 'PENDING' || a.status === 'CONFIRMED' ? (
                        <button onClick={() => handleStartService(a.id)} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                          <PlayCircle size={14} /> Start Service
                        </button>
                      ) : a.status === 'IN_PROGRESS' ? (
                        <button onClick={() => setSelectedAppt(a)} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', background: 'var(--accent-success)', borderColor: 'var(--accent-success)' }}>
                          <CheckCircle size={14} /> Finish & Invoice
                        </button>
                      ) : (
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Done</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedAppt && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '550px' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Complete Service #{selectedAppt.id}</h3>
            <form onSubmit={handleCompleteService}>
              <div className="form-group">
                <label className="form-label">Odometer Mileage (km)</label>
                <input
                  type="number"
                  className="form-input"
                  value={completionForm.mileage}
                  onChange={(e) => setCompletionForm({ ...completionForm, mileage: parseInt(e.target.value) })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Parts & Materials Used</label>
                <input
                  type="text"
                  className="form-input"
                  value={completionForm.partsUsed}
                  onChange={(e) => setCompletionForm({ ...completionForm, partsUsed: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Labor Hours</label>
                <input
                  type="number"
                  step="0.5"
                  className="form-input"
                  value={completionForm.laborHours}
                  onChange={(e) => setCompletionForm({ ...completionForm, laborHours: parseFloat(e.target.value) })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Technician Notes</label>
                <textarea
                  className="form-textarea"
                  rows="3"
                  value={completionForm.technicianNotes}
                  onChange={(e) => setCompletionForm({ ...completionForm, technicianNotes: e.target.value })}
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setSelectedAppt(null)} className="btn btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, background: 'var(--accent-success)', borderColor: 'var(--accent-success)' }}>
                  Complete & Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
