import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { 
  Car, 
  Plus, 
  Trash2, 
  Eye, 
  AlertCircle, 
  Zap, 
  Fuel, 
  Calendar,
  Wrench,
  Gauge,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export const Vehicles = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showModal, setShowModal] = useState(false);

  const [newVehicle, setNewVehicle] = useState({
    registrationNumber: '',
    make: 'Maruti Suzuki',
    model: 'Swift',
    year: 2023,
    fuelType: 'Petrol',
    mileage: 15000,
    vin: '',
  });

  useEffect(() => {
    fetchVehicles();
  }, [user]);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const res = await API.get(user?.role === 'CUSTOMER' ? `/vehicles/customer/${user.id}` : '/vehicles');
      setVehicles(res.data || []);
    } catch (err) {
      setError('Failed to fetch vehicles.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await API.post('/vehicles', {
        registrationNumber: newVehicle.registrationNumber.trim().toUpperCase(),
        make: newVehicle.make.trim(),
        model: newVehicle.model.trim(),
        year: parseInt(newVehicle.year) || new Date().getFullYear(),
        fuelType: newVehicle.fuelType,
        mileage: parseInt(newVehicle.mileage) || 0,
        vin: newVehicle.vin?.trim() || '',
        customerId: user.id,
      });

      setShowModal(false);
      setSuccessMsg(`Vehicle ${newVehicle.make} ${newVehicle.model} added successfully!`);
      setTimeout(() => setSuccessMsg(''), 4000);

      setNewVehicle({
        registrationNumber: '',
        make: 'Maruti Suzuki',
        model: 'Swift',
        year: 2023,
        fuelType: 'Petrol',
        mileage: 15000,
        vin: '',
      });
      fetchVehicles();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add vehicle.');
    }
  };

  const handleDelete = async (id, reg) => {
    if (!window.confirm(`Are you sure you want to remove vehicle ${reg}?`)) return;
    try {
      await API.delete(`/vehicles/${id}`);
      setSuccessMsg(`Vehicle ${reg} removed.`);
      setTimeout(() => setSuccessMsg(''), 3000);
      fetchVehicles();
    } catch (err) {
      alert('Failed to delete vehicle.');
    }
  };

  const petrolCount = vehicles.filter((v) => v.fuelType === 'Petrol').length;
  const dieselCount = vehicles.filter((v) => v.fuelType === 'Diesel').length;
  const evCount = vehicles.filter((v) => v.fuelType === 'Electric').length;

  return (
    <div>
      <Header title="My Vehicles" />

      {error && (
        <div className="alert-error" style={{ marginBottom: '1.5rem' }}>
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div
          style={{
            marginBottom: '1.5rem',
            padding: '0.85rem 1.25rem',
            background: '#ecfdf5',
            color: '#065f46',
            border: '1px solid #a7f3d0',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            fontWeight: 600
          }}
        >
          <CheckCircle2 size={18} color="#059669" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Overview Statistics Cards */}
      <div className="grid-stats" style={{ marginBottom: '1.75rem' }}>
        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Total Vehicles</span>
            <Car color="var(--accent-primary)" size={22} />
          </div>
          <span className="stat-value">{vehicles.length}</span>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Petrol Vehicles</span>
            <span style={{ fontSize: '1.25rem' }}>⛽</span>
          </div>
          <span className="stat-value">{petrolCount}</span>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Diesel Vehicles</span>
            <span style={{ fontSize: '1.25rem' }}>🛢️</span>
          </div>
          <span className="stat-value">{dieselCount}</span>
        </div>

        <div className="stat-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-title">Electric (EV)</span>
            <Zap color="#059669" size={22} />
          </div>
          <span className="stat-value">{evCount}</span>
        </div>
      </div>

      {/* Main Garage Fleet Panel */}
      <div className="glass-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-primary)' }}>
              Registered Vehicles ({vehicles.length})
            </h3>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Select a vehicle to book service or inspect maintenance history
            </p>
          </div>

          {user?.role === 'CUSTOMER' && (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link to="/book-service" className="btn btn-secondary">
                <Wrench size={16} /> Book Service
              </Link>
              <button onClick={() => setShowModal(true)} className="btn btn-primary">
                <Plus size={18} />
                <span>Add Vehicle</span>
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)', padding: '2rem 0', textAlign: 'center' }}>Loading vehicles...</p>
        ) : vehicles.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'var(--accent-blue-subtle)',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem'
              }}
            >
              <Car size={32} />
            </div>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '1.15rem' }}>
              No Vehicles Registered Yet
            </h4>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '420px', margin: '0 auto 1.5rem', fontSize: '0.9rem' }}>
              Add your vehicle with its fuel type (Petrol, Diesel, or Electric) to see custom service prices in Rupees (₹) and book instant appointments.
            </p>
            {user?.role === 'CUSTOMER' ? (
              <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ margin: '0 auto' }}>
                <Plus size={18} /> Add Your Vehicle
              </button>
            ) : null}
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '1.25rem',
              marginTop: '1rem'
            }}
          >
            {vehicles.map((v) => {
              const isEV = v.fuelType === 'Electric';
              const isDiesel = v.fuelType === 'Diesel';

              return (
                <div
                  key={v.id}
                  style={{
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.35rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div>
                    {/* Top Badges */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                      <span
                        className="status-badge"
                        style={{
                          background: isEV ? '#ecfdf5' : isDiesel ? '#fef3c7' : '#eff6ff',
                          color: isEV ? '#047857' : isDiesel ? '#b45309' : '#1d4ed8',
                          border: isEV ? '1px solid #a7f3d0' : isDiesel ? '1px solid #fde68a' : '1px solid #bfdbfe',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.25rem 0.65rem'
                        }}
                      >
                        {isEV ? '⚡ Electric (EV)' : isDiesel ? '🛢️ Diesel' : '⛽ Petrol'}
                      </span>

                      {/* Indian Registration Plate Style Badge */}
                      <span
                        style={{
                          background: '#ffffff',
                          color: '#0f172a',
                          border: '2px solid #0f172a',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '4px',
                          fontSize: '0.85rem',
                          fontFamily: 'monospace',
                          fontWeight: 800,
                          letterSpacing: '0.5px'
                        }}
                      >
                        {v.registrationNumber}
                      </span>
                    </div>

                    {/* Vehicle Title */}
                    <h3 style={{ margin: '0 0 0.85rem 0', fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 700 }}>
                      {v.make} {v.model}
                    </h3>

                    {/* Vehicle Quick Specs */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '0.65rem',
                        background: 'rgba(241, 245, 249, 0.6)',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.85rem',
                        marginBottom: '1.25rem'
                      }}
                    >
                      <div>
                        <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem' }}>Year</span>
                        <strong style={{ color: 'var(--text-primary)' }}>{v.year || '2023'}</strong>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem' }}>Odometer</span>
                        <strong style={{ color: 'var(--text-primary)' }}>
                          {v.mileage ? `${Number(v.mileage).toLocaleString('en-IN')} km` : '15,000 km'}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                    {user?.role === 'CUSTOMER' && (
                      <Link
                        to="/book-service"
                        className="btn btn-primary"
                        style={{ flex: 2, justifyContent: 'center', padding: '0.5rem 0.85rem', fontSize: '0.85rem' }}
                      >
                        <Wrench size={14} />
                        <span>Book Service</span>
                      </Link>
                    )}

                    <Link
                      to={`/vehicles/${v.id}`}
                      className="btn btn-secondary"
                      style={{ flex: 1, justifyContent: 'center', padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                      title="View Details & History"
                    >
                      <Eye size={14} />
                      <span>Details</span>
                    </Link>

                    {user?.role === 'CUSTOMER' && (
                      <button
                        onClick={() => handleDelete(v.id, v.registrationNumber)}
                        className="btn btn-secondary"
                        style={{ padding: '0.5rem 0.65rem', color: '#ef4444', borderColor: '#fecaca' }}
                        title="Delete Vehicle"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* ADD VEHICLE MODAL (NO CAR IMAGE URL / NO 360) */}
      {/* ======================================================== */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal-content" style={{ maxWidth: '520px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>Add New Vehicle</h3>
                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Enter your vehicle details to book garage services
                </p>
              </div>
              <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="form-group" style={{ marginBottom: '1.15rem' }}>
                <label className="form-label">Registration Number (Number Plate) *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. MH 02 AB 1234 or DL 01 CD 5678"
                  value={newVehicle.registrationNumber}
                  onChange={(e) => setNewVehicle({ ...newVehicle, registrationNumber: e.target.value })}
                  required
                  style={{ textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.15rem' }}>
                <div className="form-group">
                  <label className="form-label">Make (Brand) *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Maruti, Hyundai, Tata, Honda"
                    value={newVehicle.make}
                    onChange={(e) => setNewVehicle({ ...newVehicle, make: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Model *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Swift, Creta, Nexon, City"
                    value={newVehicle.model}
                    onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.15rem' }}>
                <div className="form-group">
                  <label className="form-label">Fuel Type *</label>
                  <select
                    className="form-select"
                    value={newVehicle.fuelType}
                    onChange={(e) => setNewVehicle({ ...newVehicle, fuelType: e.target.value })}
                  >
                    <option value="Petrol">⛽ Petrol</option>
                    <option value="Diesel">🛢️ Diesel</option>
                    <option value="Electric">⚡ Electric (EV)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Manufacturing Year *</label>
                  <input
                    type="number"
                    className="form-input"
                    value={newVehicle.year}
                    onChange={(e) => setNewVehicle({ ...newVehicle, year: parseInt(e.target.value) || 2023 })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Current Odometer (km)</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="e.g. 15000"
                    value={newVehicle.mileage}
                    onChange={(e) => setNewVehicle({ ...newVehicle, mileage: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">VIN / Chassis No (Optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Optional VIN"
                    value={newVehicle.vin}
                    onChange={(e) => setNewVehicle({ ...newVehicle, vin: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 2, justifyContent: 'center' }}
                >
                  <Plus size={18} /> Save Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
