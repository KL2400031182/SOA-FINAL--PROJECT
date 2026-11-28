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
  ArrowRight,
  Headphones,
  X
} from 'lucide-react';
import { CustomerCareModal } from '../components/CustomerCareModal';
import {
  getDismissedCancels,
  dismissCancelBanner,
  findResolution,
  findValidCoupon
} from '../utils/customerCareStore';

export const ServiceHistory = () => {
  const { user } = useContext(AuthContext);
  const [records, setRecords] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL'); // 'ALL' | 'SUCCESS' | 'FAILED'
  const [dismissedCancels, setDismissedCancels] = useState(() => getDismissedCancels());
  const [careTarget, setCareTarget] = useState(null);
  const [resolutionsVersion, setResolutionsVersion] = useState(0);

  useEffect(() => {
    fetchRecords();
  }, [user]);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const isCustomer = user?.role === 'CUSTOMER';
      const [recordsRes, apptsRes, vehsRes] = await Promise.all([
        API.get('/records').catch(() => ({ data: [] })),
        API.get(isCustomer ? `/bookings/appointments/customer/${user.id}` : '/bookings/appointments').catch(() => ({ data: [] })),
        API.get(isCustomer ? `/vehicles/customer/${user.id}` : '/vehicles').catch(() => ({ data: [] }))
      ]);

      const allRecords = recordsRes.data || [];
      const appts = apptsRes.data || [];
      const vehs = vehsRes.data || [];

      setAppointments(appts);
      setVehicles(vehs);

      const myApptIds = new Set(appts.map((a) => a.id));
      const myVehicleIds = new Set(vehs.map((v) => v.id));
      const apptById = new Map(appts.map((a) => [a.id, a]));

      const baseRecords = isCustomer
        ? allRecords.filter(
            (r) =>
              (r.appointmentId && myApptIds.has(r.appointmentId)) ||
              (r.vehicleId && myVehicleIds.has(r.vehicleId))
          )
        : allRecords;

      // Sync CANCELLED status + polite technician cancellation reason for ALL roles (Customer, Technician, Admin)
      const syncedRecords = baseRecords.map((r) => {
        const linkedAppt = r.appointmentId ? apptById.get(r.appointmentId) : null;
        const careRes = findResolution({ appointmentId: r.appointmentId, recordId: r.id });

        if ((linkedAppt && linkedAppt.status === 'CANCELLED') || careRes) {
          const cleanReason = (linkedAppt?.notes || '')
            .replace('[CANCELLED_BY_TECH] ', '')
            .replace('[CANCELLED_BY_CUSTOMER] ', '');
          return {
            ...r,
            status: 'CANCELLED',
            cancelledByTech: (linkedAppt?.notes || '').includes('[CANCELLED_BY_TECH]'),
            description:
              cleanReason ||
              r.description ||
              'Cancelled by Technician — We sincerely apologize for the inconvenience.'
          };
        }
        return r;
      });

      // Include any appointments not yet in service_records table (for all roles)
      const coveredApptIds = new Set(syncedRecords.map((r) => r.appointmentId).filter(Boolean));
      const unrecordedAppts = appts
        .filter((a) => !coveredApptIds.has(a.id))
        .map((a) => {
          const cleanNotes = (a.notes || '')
            .replace('[CANCELLED_BY_TECH] ', '')
            .replace('[CANCELLED_BY_CUSTOMER] ', '');
          return {
            id: `APPT-${a.id}`,
            appointmentId: a.id,
            vehicleId: a.vehicleId,
            serviceType: a.serviceType,
            serviceDate: a.serviceDate,
            description: cleanNotes || `Scheduled appointment #${a.id} in ${a.serviceBay || 'Bay'} (${a.startTime || ''})`,
            status: a.status === 'COMPLETED' ? 'COMPLETED' : (a.status === 'CANCELLED' ? 'CANCELLED' : 'CONFIRMED'),
            cancelledByTech: (a.notes || '').includes('[CANCELLED_BY_TECH]'),
            laborHours: 0,
            technicianNotes: cleanNotes || 'Service appointment registered'
          };
        });

      setRecords([...syncedRecords, ...unrecordedAppts]);
    } catch (err) {
      console.error('Failed to fetch service history records:', err);
    } finally {
      setLoading(false);
    }
  };

  const isWaitingStatus = (status) =>
    status === 'WAITING_PARTS' || status === 'WAITING_APPROVAL' || status === 'ON_HOLD';

  const extractWaitingReason = (notes) => {
    if (!notes) return null;
    const match = notes.match(/\[WAITING:\s*(.*?)\]/);
    return match ? match[1] : null;
  };

  const activeAppts = appointments.filter(
    (a) => a.status === 'IN_PROGRESS' || isWaitingStatus(a.status) || a.status === 'CONFIRMED' || a.status === 'PENDING'
  );

  const waitingAppts = appointments.filter((a) => isWaitingStatus(a.status) || (a.notes && a.notes.includes('[WAITING:')));
  const cancelledAppts = appointments.filter(
    (a) => a.status === 'CANCELLED' && !dismissedCancels.includes(String(a.id))
  );

  const handleDismissCancel = (apptId) => {
    dismissCancelBanner(apptId);
    setDismissedCancels(getDismissedCancels());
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

      {/* Polite Cancellation Notices from Technician (visible to Customer & Admin) */}
      {(user?.role === 'CUSTOMER' || user?.role === 'ADMIN') && cancelledAppts.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          {cancelledAppts.map((ca) => {
            const isTechCancel = (ca.notes || '').includes('[CANCELLED_BY_TECH]');
            const cleanReason = (ca.notes || '')
              .replace('[CANCELLED_BY_TECH] ', '')
              .replace('[CANCELLED_BY_CUSTOMER] ', '');
            return (
              <div
                key={`cancel-${ca.id}`}
                style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.15rem 1.25rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  boxShadow: 'var(--shadow-sm)',
                  marginBottom: '0.75rem'
                }}
              >
                <div style={{ background: '#fee2e2', color: '#dc2626', padding: '0.55rem', borderRadius: '50%', flexShrink: 0 }}>
                  <XCircle size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <strong style={{ color: '#991b1b', fontSize: '0.98rem' }}>
                      {isTechCancel
                        ? `Appointment Cancelled by Technician (Booking #${ca.id} — ${ca.serviceType})`
                        : `Cancelled Appointment (Booking #${ca.id} — ${ca.serviceType})`}
                    </strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#b91c1c', background: '#fee2e2', padding: '0.2rem 0.6rem', borderRadius: '999px' }}>
                        {ca.serviceDate}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDismissCancel(ca.id)}
                        title="Dismiss cancellation notice"
                        style={{
                          background: '#fee2e2',
                          color: '#991b1b',
                          border: '1px solid #fecaca',
                          borderRadius: '50%',
                          width: '26px',
                          height: '26px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                  <p style={{ margin: 0, color: '#7f1d1d', fontSize: '0.88rem', lineHeight: 1.5 }}>
                    {cleanReason || 'We sincerely apologize for the inconvenience. This appointment was cancelled. Please feel free to reschedule at your earliest convenience.'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Live Garage Notifications (Waiting / Delays / Progress) */}
      {waitingAppts.length > 0 && (
        <div style={{ marginBottom: '1.75rem' }}>
          {waitingAppts.map((wa) => {
            const reason = extractWaitingReason(wa.notes) || wa.notes;
            return (
              <div
                key={wa.id}
                style={{
                  background: '#fff7ed',
                  border: '1px solid #fed7aa',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  boxShadow: 'var(--shadow-sm)',
                  marginBottom: '0.75rem'
                }}
              >
                <div
                  style={{
                    background: '#ffedd5',
                    color: '#ea580c',
                    padding: '0.6rem',
                    borderRadius: '50%',
                    flexShrink: 0
                  }}
                >
                  <Clock size={22} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <strong style={{ color: '#9a3412', fontSize: '1rem' }}>
                        Service Notice from Technician (Job #{wa.id})
                      </strong>
                      <span className="status-badge status-WAITING" style={{ padding: '0.2rem 0.6rem', fontSize: '0.72rem' }}>
                        {wa.status}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: '#9a3412', fontWeight: 600 }}>
                      Bay: {wa.serviceBay}
                    </span>
                  </div>
                  <p style={{ margin: 0, color: '#7c2d12', fontSize: '0.92rem', fontWeight: 500 }}>
                    {reason}
                  </p>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.78rem', color: '#c2410c' }}>
                    Service: <strong>{wa.serviceType}</strong> • Scheduled: <strong>{wa.serviceDate} ({wa.startTime})</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Overview Metric Cards (Clickable Filters) */}
      <div className="grid-metrics" style={{ marginBottom: '2rem' }}>
        <div
          className="metric-card"
          onClick={() => setActiveFilter('ALL')}
          style={{
            cursor: 'pointer',
            border: activeFilter === 'ALL' ? '2px solid var(--accent-primary)' : undefined
          }}
        >
          <div className="metric-header">
            <span className="metric-title">Total Service Logs</span>
            <div className="metric-icon" style={{ background: 'var(--accent-blue-subtle)', color: 'var(--accent-primary)' }}>
              <History size={20} />
            </div>
          </div>
          <div className="metric-value">{records.length}</div>
          <div className="metric-footer" style={{ color: 'var(--text-secondary)' }}>
            {user?.role === 'CUSTOMER' ? 'Click to view all service logs' : 'All garage bookings and payment attempts'}
          </div>
        </div>

        <div
          className="metric-card"
          onClick={() => setActiveFilter('SUCCESS')}
          style={{
            cursor: 'pointer',
            border: activeFilter === 'SUCCESS' ? '2px solid var(--accent-success)' : undefined
          }}
        >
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
            ✓ Click to view cleared &amp; confirmed services
          </div>
        </div>

        <div
          className="metric-card"
          onClick={() => setActiveFilter('FAILED')}
          style={{
            cursor: 'pointer',
            border: activeFilter === 'FAILED' ? '2px solid var(--accent-danger)' : undefined
          }}
        >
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
            {failedRecords.length > 0 ? 'Click to view cancelled / refund options' : 'Zero failed attempts'}
          </div>
        </div>
      </div>

      {/* Main Service History Table with Filter Pills */}
      <div className="glass-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.15rem' }}>
              {user?.role === 'CUSTOMER' ? `My Service & Repair Logs (${filteredRecords.length})` : `Service Logs & Payment Attempts (${filteredRecords.length})`}
            </h3>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {user?.role === 'CUSTOMER' ? 'Your personal vehicle bookings, active repairs, and service histories' : 'Tracking successful bookings as well as timed-out and failed payment attempts'}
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

            {user?.role === 'CUSTOMER' && (
              <Link to="/book-service" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                <PlusCircle size={16} /> Book New Service
              </Link>
            )}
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
                      <td>
                        {(() => {
                          const v = vehicles.find((item) => String(item.id) === String(r.vehicleId));
                          if (v) {
                            return (
                              <div>
                                <strong style={{ color: 'var(--text-primary)', display: 'block' }}>
                                  {v.make} {v.model}
                                </strong>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                                  {v.registrationNumber}
                                </span>
                              </div>
                            );
                          }
                          return <span>Vehicle #{r.vehicleId}</span>;
                        })()}
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {r.serviceType}
                      </td>
                      <td>{r.serviceDate}</td>
                      <td style={{ fontSize: '0.825rem', color: isFailed ? '#b91c1c' : 'var(--text-secondary)', maxWidth: '320px' }}>
                        <div>{r.description || r.technicianNotes || 'Standard service log'}</div>
                        {(() => {
                          const res = findResolution({ appointmentId: r.appointmentId, recordId: r.id });
                          if (!res) return null;
                          return (
                            <div
                              style={{
                                marginTop: '0.4rem',
                                padding: '0.3rem 0.55rem',
                                borderRadius: '6px',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                background: res.type === 'REFUND' ? '#eff6ff' : '#ecfdf5',
                                color: res.type === 'REFUND' ? '#1d4ed8' : '#047857',
                                border: `1px solid ${res.type === 'REFUND' ? '#bfdbfe' : '#a7f3d0'}`
                              }}
                            >
                              {res.type === 'REFUND'
                                ? `✓ Refund Update: ₹${res.amount.toLocaleString('en-IN')} to same account (${res.refundRef})`
                                : (res.couponUsed || !findValidCoupon(res.couponCode))
                                ? `✓ Coupon Completed: ${res.couponCode}`
                                : `🎟️ Coupon: ${res.couponCode} (Exp: ${res.expiresAt})`}
                            </div>
                          );
                        })()}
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
                          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() =>
                                setCareTarget({
                                  appointmentId: r.appointmentId,
                                  recordId: r.id,
                                  customerId: user?.id,
                                  customerName: user?.name,
                                  amount: 2500,
                                  label: `${r.serviceType} (${r.serviceDate})`
                                })
                              }
                              className="btn btn-primary"
                              style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem', background: '#2563eb' }}
                            >
                              <Headphones size={13} /> Customer Care
                            </button>
                            {user?.role === 'CUSTOMER' ? (
                              <Link
                                to="/book-service"
                                className="btn btn-secondary"
                                style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
                              >
                                <RotateCcw size={13} /> Retry
                              </Link>
                            ) : (
                              <Link
                                to={r.vehicleId ? `/vehicles/${r.vehicleId}` : '/appointments'}
                                className="btn btn-secondary"
                                style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
                              >
                                View Details
                              </Link>
                            )}
                          </div>
                        ) : (
                          <Link
                            to={r.vehicleId ? `/vehicles/${r.vehicleId}` : (user?.role === 'CUSTOMER' ? '/vehicles' : '/appointments')}
                            className="btn btn-secondary"
                            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                          >
                            View Details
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

      {careTarget && (
        <CustomerCareModal
          item={careTarget}
          user={user}
          onClose={() => setCareTarget(null)}
          onResolved={() => setResolutionsVersion((v) => v + 1)}
        />
      )}
    </div>
  );
};
