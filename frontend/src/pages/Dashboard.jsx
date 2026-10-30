import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { Car, Calendar, CheckCircle, Clock, FileText, CreditCard, PlusCircle } from 'lucide-react';

export const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalVehicles: 0,
    upcomingServices: 0,
    completedServices: 0,
    pendingAppointments: 0,
    totalInvoices: 0,
    pendingPayments: 0,
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [vRes, aRes, iRes] = await Promise.all([
        API.get(user?.role === 'CUSTOMER' ? `/vehicles/customer/${user.id}` : '/vehicles'),
        API.get(user?.role === 'CUSTOMER' ? `/bookings/appointments/customer/${user.id}` : '/bookings/appointments'),
        API.get(user?.role === 'CUSTOMER' ? `/billing/invoices/customer/${user.id}` : '/billing/invoices'),
      ]);

      const vehicles = vRes.data || [];
      const appointments = aRes.data || [];
      const invoices = iRes.data || [];

      const upcoming = appointments.filter(a => a.status === 'CONFIRMED' || a.status === 'PENDING').length;
      const completed = appointments.filter(a => a.status === 'COMPLETED').length;
      const pendingAppts = appointments.filter(a => a.status === 'PENDING').length;
      const pendingPay = invoices.filter(i => i.paymentStatus === 'PENDING').length;

      setStats({
        totalVehicles: vehicles.length,
        upcomingServices: upcoming,
        completedServices: completed,
        pendingAppointments: pendingAppts,
        totalInvoices: invoices.length,
        pendingPayments: pendingPay,
      });

      setRecentAppointments(appointments.slice(0, 5));
    } catch (err) {
      console.error('Error fetching dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header title="Dashboard Overview" />

      <div className="grid-stats">
        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Total Vehicles</span>
            <Car color="var(--accent-primary)" size={24} />
          </div>
          <span className="stat-value">{stats.totalVehicles}</span>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Upcoming Services</span>
            <Calendar color="var(--accent-primary)" size={24} />
          </div>
          <span className="stat-value">{stats.upcomingServices}</span>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Completed Services</span>
            <CheckCircle color="var(--accent-success)" size={24} />
          </div>
          <span className="stat-value">{stats.completedServices}</span>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Pending Appointments</span>
            <Clock color="var(--accent-warning)" size={24} />
          </div>
          <span className="stat-value">{stats.pendingAppointments}</span>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Total Invoices</span>
            <FileText color="var(--accent-purple)" size={24} />
          </div>
          <span className="stat-value">{stats.totalInvoices}</span>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Pending Payments</span>
            <CreditCard color="var(--accent-danger)" size={24} />
          </div>
          <span className="stat-value">{stats.pendingPayments}</span>
        </div>
      </div>

      <div className="glass-panel">
        <div className="panel-header">
          <h3>Recent Appointments</h3>
          <Link to="/book-service" className="btn btn-primary">
            <PlusCircle size={18} />
            <span>Book New Service</span>
          </Link>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Loading dashboard records...</p>
        ) : recentAppointments.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No recent service appointments found.</p>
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
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentAppointments.map((appt) => (
                  <tr key={appt.id}>
                    <td>#{appt.id}</td>
                    <td style={{ fontWeight: 600 }}>{appt.serviceType}</td>
                    <td>{appt.serviceDate} ({appt.startTime})</td>
                    <td>{appt.serviceBay}</td>
                    <td>
                      <span className={`status-badge status-${appt.status}`}>
                        {appt.status}
                      </span>
                    </td>
                    <td>
                      <Link to="/appointments" className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                        View
                      </Link>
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
