import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { 
  FileText, 
  Eye, 
  CreditCard, 
  Phone, 
  User, 
  AlertTriangle, 
  CheckCircle, 
  Search,
  Filter,
  Headphones,
  Ticket
} from 'lucide-react';
import { CustomerCareModal } from '../components/CustomerCareModal';
import { findResolution, getCareResolutions, findValidCoupon } from '../utils/customerCareStore';

export const InvoiceList = () => {
  const { user } = useContext(AuthContext);
  const [invoices, setInvoices] = useState([]);
  const [users, setUsers] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'PAID'
  const [searchTerm, setSearchTerm] = useState('');
  const [careTarget, setCareTarget] = useState(null);
  const [careVersion, setCareVersion] = useState(0);

  useEffect(() => {
    fetchInvoices();
  }, [user]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const isCustomer = user?.role === 'CUSTOMER';
      const url = isCustomer ? `/billing/invoices/customer/${user.id}` : '/billing/invoices';

      const promises = [API.get(url).catch(() => ({ data: [] }))];
      if (!isCustomer) {
        promises.push(
          API.get('/auth/users')
            .catch(() => API.get('http://localhost:8081/auth/users'))
            .catch(() => ({ data: [] }))
        );
      }

      const [invRes, usersRes] = await Promise.all(promises);
      setInvoices(invRes.data || []);

      if (usersRes?.data && Array.isArray(usersRes.data)) {
        const uMap = {};
        usersRes.data.forEach((u) => {
          uMap[u.id] = u;
        });
        setUsers(uMap);
      }
    } catch (err) {
      console.error('Failed to fetch invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  const pendingInvoices = invoices.filter((i) => i.paymentStatus === 'PENDING');
  const paidInvoices = invoices.filter((i) => i.paymentStatus === 'PAID');

  const totalPendingAmount = pendingInvoices.reduce((sum, i) => sum + (Number(i.totalAmount) || 0), 0);
  const totalPaidAmount = paidInvoices.reduce((sum, i) => sum + (Number(i.totalAmount) || 0), 0);

  const filteredInvoices = invoices.filter((inv) => {
    // Tab filter
    if (activeFilter === 'PENDING' && inv.paymentStatus !== 'PENDING') return false;
    if (activeFilter === 'PAID' && inv.paymentStatus !== 'PAID') return false;

    // Search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const cust = users[inv.customerId];
      const matchInv = inv.invoiceNumber?.toLowerCase().includes(term);
      const matchName = cust?.name?.toLowerCase().includes(term);
      const matchPhone = cust?.phone?.includes(term);
      const matchCustId = String(inv.customerId).includes(term);
      return matchInv || matchName || matchPhone || matchCustId;
    }

    return true;
  });

  return (
    <div>
      <Header title="Billing & Dynamic Invoices" />

      {/* Manager Financial KPI Overview Cards */}
      {user?.role !== 'CUSTOMER' && (
        <div 
          style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', 
            gap: '1.25rem', 
            marginBottom: '1.75rem' 
          }}
        >
          <div className="stat-card" style={{ background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="stat-title" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Total Invoices
              </span>
              <FileText color="var(--accent-primary)" size={22} />
            </div>
            <div className="stat-value" style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '0.4rem', color: 'var(--text-primary)' }}>
              {invoices.length}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
              All garage invoices issued
            </div>
          </div>

          <div className="stat-card" style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="stat-title" style={{ fontSize: '0.85rem', color: '#92400e', fontWeight: 700 }}>
                ⚠️ Unpaid Customer Dues
              </span>
              <AlertTriangle color="#d97706" size={22} />
            </div>
            <div className="stat-value" style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '0.4rem', color: '#b45309' }}>
              ₹{totalPendingAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#92400e', marginTop: '0.35rem', fontWeight: 600 }}>
              {pendingInvoices.length} customers with pending balance to collect
            </div>
          </div>

          <div className="stat-card" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="stat-title" style={{ fontSize: '0.85rem', color: '#166534', fontWeight: 700 }}>
                ✓ Cleared & Collected
              </span>
              <CheckCircle color="#16a34a" size={22} />
            </div>
            <div className="stat-value" style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '0.4rem', color: '#15803d' }}>
              ₹{totalPaidAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#166534', marginTop: '0.35rem', fontWeight: 600 }}>
              {paidInvoices.length} settled customer payments
            </div>
          </div>
        </div>
      )}

      {/* Main Table Panel */}
      <div className="glass-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.15rem' }}>
              {activeFilter === 'PENDING' ? `Customers Who Have Not Paid (${filteredInvoices.length})` : `Generated Garage Invoices (${filteredInvoices.length})`}
            </h3>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {user?.role !== 'CUSTOMER' 
                ? 'Manager ledger: Customer names, direct phone numbers, and outstanding amounts' 
                : 'Your invoice records and service payment statuses'}
            </p>
          </div>

          {/* Quick Search */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '260px' }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <Search size={16} color="var(--text-secondary)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="Search by customer name, phone, invoice..."
                className="form-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '2.25rem', paddingRight: '0.75rem', fontSize: '0.85rem', width: '100%' }}
              />
            </div>
          </div>
        </div>

        {/* Manager Filter Tabs */}
        {user?.role !== 'CUSTOMER' && (
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setActiveFilter('ALL')}
              className={`btn ${activeFilter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}
            >
              All Invoices ({invoices.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('PENDING')}
              className="btn"
              style={{
                padding: '0.4rem 0.85rem',
                fontSize: '0.85rem',
                background: activeFilter === 'PENDING' ? '#b45309' : '#fffbeb',
                color: activeFilter === 'PENDING' ? '#ffffff' : '#92400e',
                border: '1px solid #fde68a',
                fontWeight: 700
              }}
            >
              ⚠️ Who Has Not Paid ({pendingInvoices.length}) • Due: ₹{totalPendingAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('PAID')}
              className="btn"
              style={{
                padding: '0.4rem 0.85rem',
                fontSize: '0.85rem',
                background: activeFilter === 'PAID' ? '#15803d' : '#f0fdf4',
                color: activeFilter === 'PAID' ? '#ffffff' : '#166534',
                border: '1px solid #bbf7d0',
                fontWeight: 700
              }}
            >
              ✓ Paid in Full ({paidInvoices.length})
            </button>
          </div>
        )}

        {loading ? (
          <p style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading invoice records...</p>
        ) : filteredInvoices.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <FileText size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>No Invoices Found</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {activeFilter === 'PENDING' ? 'Great! All customers have cleared their invoices. No pending dues!' : 'No invoice records matching your filter.'}
            </p>
          </div>
        ) : (
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Invoice No</th>
                  <th>Date</th>
                  <th>Customer Details</th>
                  <th>Phone Number</th>
                  <th>Labor Cost</th>
                  <th>Parts Cost</th>
                  <th>Tax (18%)</th>
                  <th>Amount to Pay</th>
                  <th>Payment Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((inv) => {
                  const cust = users[inv.customerId];
                  const isUnpaid = inv.paymentStatus === 'PENDING';

                  return (
                    <tr 
                      key={inv.id}
                      style={{ 
                        background: isUnpaid ? '#fffdf7' : 'transparent',
                        borderLeft: isUnpaid ? '3px solid #d97706' : '3px solid transparent'
                      }}
                    >
                      <td style={{ fontWeight: 700, color: 'var(--accent-primary)', whiteSpace: 'nowrap' }}>
                        {inv.invoiceNumber}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>{inv.invoiceDate}</td>

                      {/* Customer Name & ID */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <div 
                            style={{ 
                              width: '28px', 
                              height: '28px', 
                              borderRadius: '50%', 
                              background: isUnpaid ? '#fef3c7' : 'var(--accent-blue-subtle)', 
                              color: isUnpaid ? '#b45309' : 'var(--accent-primary)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '0.75rem',
                              flexShrink: 0
                            }}
                          >
                            {cust?.name ? cust.name.charAt(0).toUpperCase() : 'C'}
                          </div>
                          <div>
                            <strong style={{ color: 'var(--text-primary)', display: 'block', fontSize: '0.9rem' }}>
                              {cust?.name || `Customer #${inv.customerId}`}
                            </strong>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              Cust ID: #{inv.customerId}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Phone Number with Click-to-Call */}
                      <td>
                        {cust?.phone ? (
                          <a
                            href={`tel:${cust.phone}`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              fontSize: '0.85rem',
                              color: isUnpaid ? '#b45309' : 'var(--accent-primary)',
                              textDecoration: 'none',
                              fontWeight: 600,
                              background: isUnpaid ? '#fef3c7' : 'rgba(241, 245, 249, 0.7)',
                              padding: '0.25rem 0.55rem',
                              borderRadius: '4px',
                              whiteSpace: 'nowrap'
                            }}
                            title="Click to call customer"
                          >
                            <Phone size={13} />
                            <span>{cust.phone}</span>
                          </a>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                            Not Provided
                          </span>
                        )}
                      </td>

                      <td>₹{inv.laborCost ? Number(inv.laborCost).toLocaleString('en-IN') : '0'}</td>
                      <td>₹{inv.partsCost ? Number(inv.partsCost).toLocaleString('en-IN') : '0'}</td>
                      <td>₹{inv.tax ? Number(inv.tax).toLocaleString('en-IN') : '0'}</td>

                      {/* Amount to Pay (Highlighted for Unpaid) */}
                      <td>
                        <div 
                          style={{ 
                            fontWeight: 800, 
                            fontSize: '1.05rem', 
                            color: isUnpaid ? '#b45309' : 'var(--accent-primary)',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          ₹{inv.totalAmount ? Number(inv.totalAmount).toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '0'}
                        </div>
                        {isUnpaid ? (
                          <span 
                            style={{ 
                              display: 'inline-block', 
                              fontSize: '0.72rem', 
                              color: '#92400e', 
                              background: '#fef3c7', 
                              border: '1px solid #fde68a',
                              padding: '0.15rem 0.45rem', 
                              borderRadius: '4px', 
                              fontWeight: 700, 
                              marginTop: '0.2rem' 
                            }}
                          >
                            ⚠️ Unpaid Balance
                          </span>
                        ) : (
                          <span 
                            style={{ 
                              display: 'inline-block', 
                              fontSize: '0.72rem', 
                              color: '#047857', 
                              background: '#ecfdf5', 
                              border: '1px solid #a7f3d0',
                              padding: '0.15rem 0.45rem', 
                              borderRadius: '4px', 
                              fontWeight: 600, 
                              marginTop: '0.2rem' 
                            }}
                          >
                            ✓ Paid in Full
                          </span>
                        )}
                      </td>

                      {/* Payment Status Badge */}
                      <td>
                        {(() => {
                          const res = findResolution({ invoiceId: inv.id, appointmentId: inv.appointmentId });
                          return (
                            <>
                              <span className={`status-badge status-${inv.paymentStatus}`}>
                                {res?.type === 'REFUND' ? 'REFUNDED' : res?.type === 'COUPON' ? 'COUPON ISSUED' : inv.paymentStatus}
                              </span>
                              {res && (
                                <div style={{ fontSize: '0.72rem', marginTop: '0.25rem', color: res.type === 'REFUND' ? '#1d4ed8' : '#047857', fontWeight: 600 }}>
                                  {res.type === 'REFUND'
                                    ? `Refund: ${res.refundRef}`
                                    : (res.couponUsed || !findValidCoupon(res.couponCode))
                                    ? `✓ Coupon Completed (${res.couponCode})`
                                    : `Coupon: ${res.couponCode} (Exp ${res.expiresAt})`}
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </td>

                      {/* Action: Only Customers see Pay Now; Manager sees Details + Customer Care */}
                      <td style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        {user?.role === 'CUSTOMER' && isUnpaid && (
                          <Link 
                            to={`/payments?invoiceId=${inv.id}`} 
                            className="btn btn-primary" 
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                          >
                            <CreditCard size={14} /> Pay Now
                          </Link>
                        )}
                        <Link 
                          to={`/invoices/${inv.id}`} 
                          className="btn btn-secondary" 
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                        >
                          <Eye size={14} /> Details
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setCareTarget({
                              invoiceId: inv.id,
                              appointmentId: inv.appointmentId,
                              invoiceNumber: inv.invoiceNumber,
                              customerId: inv.customerId,
                              customerName: cust?.name || `Customer #${inv.customerId}`,
                              amount: inv.totalAmount,
                              label: `Invoice ${inv.invoiceNumber} (${cust?.name || 'Customer'})`
                            })
                          }
                          className="btn btn-primary"
                          style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', background: '#2563eb' }}
                        >
                          <Headphones size={14} /> Customer Care
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Owner Live Payment, Refund & Coupon Updates Log */}
      {(() => {
        const allUpdates = getCareResolutions();
        if (allUpdates.length === 0) return null;
        return (
          <div className="glass-panel" style={{ marginTop: '1.75rem' }}>
            <div className="panel-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Ticket size={20} color="#2563eb" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Owner Log: Customer Care Refunds &amp; 1-Month Coupons</h3>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    All refund &amp; coupon updates processed for customers
                  </p>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {allUpdates.map((upd) => (
                <div
                  key={upd.id}
                  style={{
                    padding: '0.8rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    background: upd.type === 'REFUND' ? '#eff6ff' : '#ecfdf5',
                    border: `1px solid ${upd.type === 'REFUND' ? '#bfdbfe' : '#a7f3d0'}`
                  }}
                >
                  <strong style={{ color: '#0f172a', fontSize: '0.88rem' }}>{upd.summary}</strong>
                  <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.2rem' }}>
                    Customer: <strong>{upd.customerName || `#${upd.customerId}`}</strong> • Updated: {new Date(upd.createdAt).toLocaleString()} • By: {upd.actorRole}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {careTarget && (
        <CustomerCareModal
          item={careTarget}
          user={user}
          onClose={() => setCareTarget(null)}
          onResolved={() => {
            setCareVersion((v) => v + 1);
            fetchInvoices();
          }}
        />
      )}
    </div>
  );
};
