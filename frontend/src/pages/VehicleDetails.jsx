import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Header } from '../components/Header';
import API from '../api/axios';
import { Car, History, Wrench, ArrowLeft, Calendar, UserCheck } from 'lucide-react';

export const VehicleDetails = () => {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVehicleAndHistory();
  }, [id]);

  const fetchVehicleAndHistory = async () => {
    try {
      setLoading(true);
      const [vRes, rRes] = await Promise.all([
        API.get(`/vehicles/${id}`),
        API.get(`/records/vehicle/${id}`),
      ]);
      setVehicle(vRes.data);
      setRecords(rRes.data || []);
    } catch (err) {
      console.error('Failed to load vehicle details:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading vehicle information...</div>;
  if (!vehicle) return <div>Vehicle not found.</div>;

  return (
    <div>
      <Header title={`Vehicle Details - ${vehicle.registrationNumber}`} />

      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/vehicles" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Vehicles
        </Link>
      </div>

      <div className="glass-panel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
        <div>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Make & Model</span>
          <h3 style={{ marginTop: '0.25rem' }}>{vehicle.make} {vehicle.model}</h3>
        </div>
        <div>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Registration Number</span>
          <h3 style={{ marginTop: '0.25rem', color: 'var(--accent-primary)' }}>{vehicle.registrationNumber}</h3>
        </div>
        <div>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Year</span>
          <h3 style={{ marginTop: '0.25rem' }}>{vehicle.year}</h3>
        </div>
        <div>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Fuel Type</span>
          <h3 style={{ marginTop: '0.25rem' }}>{vehicle.fuelType}</h3>
        </div>
        <div>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Odometer Mileage</span>
          <h3 style={{ marginTop: '0.25rem' }}>{vehicle.mileage ? `${vehicle.mileage} km` : 'N/A'}</h3>
        </div>
      </div>

      <div className="glass-panel">
        <div className="panel-header">
          <h3>
            <History size={20} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
            Maintenance & Repair History ({records.length})
          </h3>
          <Link to="/book-service" className="btn btn-primary">
            <Wrench size={16} /> Book Service
          </Link>
        </div>

        {records.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No previous maintenance records registered for this vehicle.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {records.map((rec) => (
              <div key={rec.id} style={{ background: 'var(--bg-primary)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent-primary)' }}>{rec.serviceType}</span>
                    <span className={`status-badge status-${rec.status}`}>{rec.status}</span>
                  </div>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    <Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '0.25rem' }} />
                    {rec.serviceDate}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginTop: '0.5rem', fontSize: '0.9rem' }}>
                  <div>
                    <strong style={{ color: 'var(--text-secondary)' }}>Mileage:</strong> {rec.mileage ? `${rec.mileage} km` : 'N/A'}
                  </div>
                  <div>
                    <strong style={{ color: 'var(--text-secondary)' }}>Labor Hours:</strong> {rec.laborHours} hrs
                  </div>
                  <div>
                    <strong style={{ color: 'var(--text-secondary)' }}>Parts Replaced:</strong> {rec.partsUsed || 'None'}
                  </div>
                </div>

                {rec.description && (
                  <div style={{ marginTop: '0.75rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <strong>Repair Summary:</strong> {rec.description}
                  </div>
                )}
                {rec.technicianNotes && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#94a3b8', fontStyle: 'italic' }}>
                    <strong>Tech Notes:</strong> {rec.technicianNotes}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
