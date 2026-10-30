import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Wrench, 
  LayoutDashboard, 
  Car, 
  Calendar, 
  History, 
  FileText, 
  UserCheck, 
  Users, 
  LogOut, 
  User, 
  ShieldAlert, 
  PlusCircle,
  CreditCard 
} from 'lucide-react';

export const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);

  if (!user) return null;

  return (
    <aside className="sidebar">
      <NavLink to={user.role === 'CUSTOMER' ? "/book-service" : "/dashboard"} className="sidebar-brand">
        <Wrench size={28} />
        <span>PrecisionAuto</span>
      </NavLink>

      {/* Role Indicator Banner */}
      <div style={{ background: 'var(--accent-blue-subtle)', border: '1px solid var(--accent-blue-border)', padding: '0.6rem 0.8rem', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <ShieldAlert size={16} />
        <div>
          <div style={{ fontWeight: 700 }}>{user.role} MODE</div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{user.name}</div>
        </div>
      </div>

      <ul className="sidebar-menu">
        {/* CUSTOMER MENU */}
        {user.role === 'CUSTOMER' && (
          <>
            <li>
              <NavLink to="/book-service" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <PlusCircle size={18} />
                <span>Book Service Bay</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/vehicles" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Car size={18} />
                <span>My Vehicles</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/service-history" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <History size={18} />
                <span>Service History</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/payments" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <CreditCard size={18} />
                <span>Payment Option</span>
              </NavLink>
            </li>
          </>
        )}

        {/* TECHNICIAN MENU */}
        {user.role === 'TECHNICIAN' && (
          <>
            <li>
              <NavLink to="/technician-dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <UserCheck size={18} />
                <span>Technician Workspace</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/appointments" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Calendar size={18} />
                <span>All Garage Jobs</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/service-history" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <History size={18} />
                <span>Maintenance Records</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/vehicles" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Car size={18} />
                <span>Garage Vehicles</span>
              </NavLink>
            </li>
          </>
        )}

        {/* ADMIN MENU */}
        {user.role === 'ADMIN' && (
          <>
            <li>
              <NavLink to="/admin-dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Users size={18} />
                <span>Admin Portal</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/appointments" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Calendar size={18} />
                <span>Manage Appointments</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/vehicles" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Car size={18} />
                <span>Manage Fleet</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/invoices" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <FileText size={18} />
                <span>Manage Invoices</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/service-history" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <History size={18} />
                <span>All Service Logs</span>
              </NavLink>
            </li>
          </>
        )}

        {/* COMMON PROFILE LINK */}
        <li style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
          <NavLink to="/profile" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <User size={18} />
            <span>My Profile</span>
          </NavLink>
        </li>
      </ul>

      <div style={{ marginTop: 'auto' }}>
        <button onClick={logout} className="sidebar-link" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent-danger)' }}>
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
