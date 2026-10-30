import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Wrench, 
  ShieldCheck, 
  Calendar, 
  FileText, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  ChevronRight, 
  Car, 
  Users, 
  TrendingUp 
} from 'lucide-react';

export const LandingPage = () => {
  return (
    <div style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', minHeight: '100vh' }}>
      {/* Public Navigation Bar */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 3rem', borderBottom: '1px solid var(--border-color)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 100, background: 'rgba(255, 255, 255, 0.95)', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.35rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
          <Wrench size={30} />
          <span>PrecisionAuto Care</span>
        </div>

        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', fontSize: '0.95rem' }}>
          <a href="#features" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Features</a>
          <a href="#services" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>Services</a>
          <a href="#about" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500 }}>About Platform</a>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link to="/login" className="btn btn-secondary" style={{ padding: '0.6rem 1.25rem' }}>
            Sign In
          </Link>
          <Link to="/register" className="btn btn-primary" style={{ padding: '0.6rem 1.25rem' }}>
            Get Started <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{ padding: '5rem 2rem 4rem 2rem', textAlign: 'center', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: '#eff6ff', border: '1px solid #bfdbfe', padding: '0.4rem 1rem', borderRadius: '9999px', color: 'var(--accent-primary)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1.5rem' }}>
          <ShieldCheck size={16} /> Next-Gen Automotive Microservices Platform
        </div>

        <h1 style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.15, marginBottom: '1.5rem', background: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Precision Garage & Fleet Maintenance Operations
        </h1>

        <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '750px', margin: '0 auto 2.5rem auto', lineHeight: 1.6 }}>
          Automate vehicle service scheduling, prevent bay booking collisions in real-time, log repair histories, and generate dynamic invoices—powered by high-performance microservices architecture.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem' }}>
          <Link to="/register" className="btn btn-primary" style={{ padding: '0.9rem 2rem', fontSize: '1.05rem' }}>
            Book Your Service Now <ChevronRight size={20} />
          </Link>
          <Link to="/login" className="btn btn-secondary" style={{ padding: '0.9rem 2rem', fontSize: '1.05rem' }}>
            Access Portal
          </Link>
        </div>
      </section>

      {/* Live Stats Counter */}
      <section style={{ maxWidth: '1100px', margin: '0 auto 4rem auto', padding: '0 1rem' }}>
        <div className="glass-panel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', textAlign: 'center', padding: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--accent-primary)', fontWeight: 800 }}>10,000+</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>Vehicles Serviced</p>
          </div>
          <div>
            <h2 style={{ fontSize: '2.5rem', color: '#34d399', fontWeight: 800 }}>0%</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>Bay Collision Rate</p>
          </div>
          <div>
            <h2 style={{ fontSize: '2.5rem', color: '#c084fc', fontWeight: 800 }}>4 Active</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>Specialized Garage Bays</p>
          </div>
          <div>
            <h2 style={{ fontSize: '2.5rem', color: '#fbbf24', fontWeight: 800 }}>99.9%</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>Microservice Uptime</p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" style={{ padding: '4rem 2rem', background: '#f8fafc', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Engineered for Enterprise Garage Operations</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Built with Java Spring Cloud Microservices & React</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            <div className="stat-card" style={{ padding: '2rem' }}>
              <Calendar color="var(--accent-primary)" size={32} style={{ marginBottom: '1rem' }} />
              <h3>Collision-Free Scheduling</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem', lineHeight: 1.5 }}>
                Enforces strict server-side overlap algorithms (`newStart &lt; existingEnd AND newEnd &gt; existingStart`) preventing double-booking of garage bays.
              </p>
            </div>

            <div className="stat-card" style={{ padding: '2rem' }}>
              <FileText color="#34d399" size={32} style={{ marginBottom: '1rem' }} />
              <h3>Dynamic Automated Invoicing</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem', lineHeight: 1.5 }}>
                Calculates subtotal, replacement parts, labor hours, 18% tax rate, and discounts dynamically upon service completion.
              </p>
            </div>

            <div className="stat-card" style={{ padding: '2rem' }}>
              <ShieldCheck color="#c084fc" size={32} style={{ marginBottom: '1rem' }} />
              <h3>Role-Based JWT Security</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem', lineHeight: 1.5 }}>
                Dedicated portals for Customers, Garage Technicians, and System Administrators with BCrypt password hashing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Showcase */}
      <section id="services" style={{ padding: '4rem 2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 700 }}>Garage Service Catalog</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Precision services performed by expert certified technicians</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
          {[
            { title: 'Full Engine Maintenance', desc: 'Complete engine inspection, oil filter change, spark plugs & tuning.', bay: 'Bay-1' },
            { title: 'Brake Inspection & Replacement', desc: 'Brake pad renewal, rotor resurfacing, and hydraulic fluid flush.', bay: 'Bay-3' },
            { title: 'Tire Rotation & Wheel Alignment', desc: 'Laser-guided wheel alignment, balancing, and tire pressure check.', bay: 'Bay-3' },
            { title: 'Electrical System Diagnostics', desc: 'OBD-II computer diagnostics, battery health check, and wiring repair.', bay: 'Bay-4' },
          ].map((s, idx) => (
            <div key={idx} className="glass-panel" style={{ marginBottom: 0 }}>
              <div style={{ background: '#eff6ff', color: 'var(--accent-primary)', border: '1px solid #bfdbfe', width: 'fit-content', padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', fontWeight: 600, marginBottom: '1rem' }}>
                {s.bay}
              </div>
              <h4>{s.title}</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.5rem', lineHeight: 1.5 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-color)', padding: '3rem 2rem', background: '#ffffff', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        <p>© 2026 PrecisionAuto Care Platform (PS024). All rights reserved.</p>
        <p style={{ fontSize: '0.8rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
          Powered by Spring Cloud Microservices, Eureka, API Gateway, and React.
        </p>
      </footer>
    </div>
  );
};
