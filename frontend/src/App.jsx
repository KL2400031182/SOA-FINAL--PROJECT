import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Vehicles } from './pages/Vehicles';
import { VehicleDetails } from './pages/VehicleDetails';
import { BookService } from './pages/BookService';
import { Appointments } from './pages/Appointments';
import { ServiceHistory } from './pages/ServiceHistory';
import { InvoiceList } from './pages/InvoiceList';
import { InvoiceDetails } from './pages/InvoiceDetails';
import { CustomerPayment } from './pages/CustomerPayment';
import { TechnicianDashboard } from './pages/TechnicianDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { Profile } from './pages/Profile';
import { NotFound } from './pages/NotFound';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading PrecisionAuto Care...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// Route component to smart-redirect user after login based on Role
const HomeRedirect = () => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return null;
  if (!user) return <LandingPage />;
  if (user.role === 'ADMIN') return <Navigate to="/admin-dashboard" replace />;
  if (user.role === 'TECHNICIAN') return <Navigate to="/technician-dashboard" replace />;
  return <Navigate to="/book-service" replace />;
};

const CustomerDashboardGuard = () => {
  const { user } = useContext(AuthContext);
  if (user?.role === 'CUSTOMER') {
    return <Navigate to="/book-service" replace />;
  }
  return <Dashboard />;
};

const CustomerAppointmentsGuard = () => {
  const { user } = useContext(AuthContext);
  if (user?.role === 'CUSTOMER') {
    return <Navigate to="/service-history" replace />;
  }
  return <Appointments />;
};

const CustomerInvoicesGuard = () => {
  const { user } = useContext(AuthContext);
  if (user?.role === 'CUSTOMER') {
    return <Navigate to="/payments" replace />;
  }
  return <InvoiceList />;
};

export function AppContent() {
  const { user } = useContext(AuthContext);

  return (
    <div className={user ? 'app-layout' : ''}>
      <Sidebar />
      <main className={user ? 'main-content' : ''}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/home" element={<LandingPage />} />
          <Route path="/login" element={user ? <HomeRedirect /> : <Login />} />
          <Route path="/register" element={user ? <HomeRedirect /> : <Register />} />

          {/* Customer / Service Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><CustomerDashboardGuard /></ProtectedRoute>} />
          <Route path="/vehicles" element={<ProtectedRoute><Vehicles /></ProtectedRoute>} />
          <Route path="/vehicles/:id" element={<ProtectedRoute><VehicleDetails /></ProtectedRoute>} />
          <Route path="/book-service" element={<ProtectedRoute><BookService /></ProtectedRoute>} />
          <Route path="/appointments" element={<ProtectedRoute><CustomerAppointmentsGuard /></ProtectedRoute>} />
          <Route path="/service-history" element={<ProtectedRoute><ServiceHistory /></ProtectedRoute>} />
          <Route path="/payments" element={<ProtectedRoute><CustomerPayment /></ProtectedRoute>} />
          <Route path="/invoices" element={<ProtectedRoute><CustomerInvoicesGuard /></ProtectedRoute>} />
          <Route path="/invoices/:id" element={<ProtectedRoute><InvoiceDetails /></ProtectedRoute>} />

          {/* Separate Administration & Technician Workspace */}
          <Route path="/technician-dashboard" element={<ProtectedRoute><TechnicianDashboard /></ProtectedRoute>} />
          <Route path="/admin-dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* 404 Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
