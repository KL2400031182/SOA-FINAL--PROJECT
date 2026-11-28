import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import API from '../api/axios';
import { 
  FileText, 
  ArrowLeft, 
  Printer, 
  CheckCircle, 
  CreditCard,
  Phone,
  User,
  Car,
  AlertCircle
} from 'lucide-react';

export const InvoiceDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [invoice, setInvoice] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recordingPayment, setRecordingPayment] = useState(false);

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/billing/invoices/${id}`);
      const invData = res.data;
      setInvoice(invData);

      // Fetch payment receipt if available
      try {
        const rcptRes = await API.get(`/billing/payments/invoice/${id}`);
        if (rcptRes.data && rcptRes.data.length > 0) {
          setReceipt(rcptRes.data[0]);
        }
      } catch (e) {
        // No receipt yet or optional
      }

      // Fetch Customer Info
      if (invData?.customerId) {
        try {
          const custRes = await API.get(`/auth/users/${invData.customerId}`).catch(() => 
            API.get(`http://localhost:8081/auth/users/${invData.customerId}`)
          );
          if (custRes?.data) {
            setCustomer(custRes.data);
          }
        } catch (custErr) {
          console.warn('Customer info fetch:', custErr);
        }
      }

      // Fetch Vehicle Info
      if (invData?.vehicleId) {
        try {
          const vehRes = await API.get(`/vehicles/${invData.vehicleId}`).catch(() =>
            API.get(`http://localhost:8082/vehicles/${invData.vehicleId}`)
          );
          if (vehRes?.data) {
            setVehicle(vehRes.data);
          }
        } catch (vehErr) {
          console.warn('Vehicle info fetch:', vehErr);
        }
      }
    } catch (err) {
      console.error('Failed to load invoice:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordOfflinePayment = async () => {
    const custName = customer?.name || `Customer #${invoice.customerId}`;
    if (!window.confirm(`Confirm receipt of ₹${Number(invoice.totalAmount).toLocaleString('en-IN')} from ${custName} in Cash / Counter? This will mark the bill as PAID.`)) {
      return;
    }

    try {
      setRecordingPayment(true);
      const txnRef = 'CASH-' + Math.floor(10000000 + Math.random() * 90000000);

      // Try registering receipt in billing-service
      await API.post('/billing/payments/process', {
        invoiceId: invoice.id,
        customerId: invoice.customerId,
        amount: invoice.totalAmount,
        paymentMethod: 'CASH',
        transactionId: txnRef,
        status: 'PAID'
      }).catch(async () => {
        // Fallback to direct invoice payment status update
        await API.put(`/billing/invoices/${invoice.id}/payment?status=PAID`);
      });

      alert(`Payment of ₹${Number(invoice.totalAmount).toLocaleString('en-IN')} successfully recorded! Invoice marked as PAID.`);
      fetchInvoice();
    } catch (err) {
      console.error('Failed to record payment:', err);
      alert('Failed to record payment.');
    } finally {
      setRecordingPayment(false);
    }
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading invoice details...</div>;
  if (!invoice) return <div style={{ padding: '2rem' }}>Invoice not found.</div>;

  return (
    <div>
      <Header title={`Invoice #${invoice.invoiceNumber}`} />

      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/invoices" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Invoices
        </Link>
        <button onClick={() => window.print()} className="btn btn-secondary">
          <Printer size={16} /> Print Invoice
        </button>
      </div>

      <div className="glass-panel" style={{ maxWidth: '800px', margin: '0 auto', padding: '2.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ color: 'var(--accent-primary)', fontSize: '1.5rem', margin: 0 }}>PrecisionAuto Care</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0.25rem 0 0 0' }}>Official Service & Garage Invoice</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h3 style={{ margin: 0 }}>INVOICE</h3>
            <p style={{ color: 'var(--accent-primary)', fontWeight: 700, margin: '0.2rem 0' }}>{invoice.invoiceNumber}</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>Date: {invoice.invoiceDate}</p>
          </div>
        </div>

        {/* Customer & Payment Status Info */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>Billed To:</span>
            <div style={{ marginTop: '0.4rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <User size={16} color="var(--accent-primary)" />
                <strong style={{ fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                  {customer?.name || `Customer #${invoice.customerId}`}
                </strong>
              </div>
              {customer?.phone && (
                <div style={{ marginTop: '0.25rem' }}>
                  <a
                    href={`tel:${customer.phone}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.85rem',
                      color: 'var(--accent-primary)',
                      textDecoration: 'none',
                      fontWeight: 600
                    }}
                    title="Click to call customer"
                  >
                    <Phone size={13} /> {customer.phone}
                  </a>
                </div>
              )}
              {customer?.email && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                  {customer.email}
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <Car size={15} color="var(--accent-primary)" />
                <span>
                  {vehicle 
                    ? `${vehicle.make} ${vehicle.model} (${vehicle.registrationNumber || 'No Plate'})` 
                    : `Vehicle ID: #${invoice.vehicleId}`}
                </span>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>Payment Status:</span>
            <div style={{ marginTop: '0.4rem' }}>
              <span 
                className={`status-badge status-${invoice.paymentStatus}`} 
                style={{ 
                  fontSize: '0.9rem', 
                  padding: '0.4rem 1rem',
                  fontWeight: 700 
                }}
              >
                {invoice.paymentStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Cost Breakdown Table */}
        <div className="custom-table-container" style={{ marginBottom: '2rem' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Description</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Technician Labor Cost</td>
                <td style={{ textAlign: 'right' }}>₹{invoice.laborCost ? Number(invoice.laborCost).toLocaleString('en-IN') : '0'}</td>
              </tr>
              <tr>
                <td>Replacement Parts & Fluids</td>
                <td style={{ textAlign: 'right' }}>₹{invoice.partsCost ? Number(invoice.partsCost).toLocaleString('en-IN') : '0'}</td>
              </tr>
              <tr>
                <td>Service & Workshop Charge</td>
                <td style={{ textAlign: 'right' }}>₹{invoice.serviceCharge ? Number(invoice.serviceCharge).toLocaleString('en-IN') : '0'}</td>
              </tr>
              <tr>
                <td>Government Tax (18%)</td>
                <td style={{ textAlign: 'right' }}>₹{invoice.tax ? Number(invoice.tax).toLocaleString('en-IN') : '0'}</td>
              </tr>
              {invoice.discount > 0 && (
                <tr style={{ color: 'var(--accent-success)', fontWeight: 600 }}>
                  <td>Promotional Discount</td>
                  <td style={{ textAlign: 'right' }}>-₹{Number(invoice.discount).toLocaleString('en-IN')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Total Billed Amount */}
        <div style={{ borderTop: '2px solid var(--accent-primary)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '1.25rem', fontWeight: 700 }}>Total Billed Amount:</span>
          <span style={{ fontSize: '2rem', fontWeight: 800, color: invoice.paymentStatus === 'PENDING' ? '#b45309' : 'var(--accent-primary)' }}>
            ₹{invoice.totalAmount ? Number(invoice.totalAmount).toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '0'}
          </span>
        </div>

        {/* Receipt (if already paid) */}
        {receipt && (
          <div style={{ marginTop: '2rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle size={18} color="var(--accent-success)" />
                <strong style={{ color: 'var(--accent-primary)', fontSize: '1rem' }}>Official Payment Receipt</strong>
              </div>
              <span className="status-badge" style={{ background: '#ecfdf5', color: '#047857', fontWeight: 700 }}>
                {receipt.paymentStatus || 'PAID'}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', fontSize: '0.875rem' }}>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Receipt Number: </span>
                <strong>{receipt.receiptNumber}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Txn Reference: </span>
                <span style={{ fontFamily: 'monospace' }}>{receipt.transactionId}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Payment Date: </span>
                <span>{receipt.paymentDate ? new Date(receipt.paymentDate).toLocaleString() : 'N/A'}</span>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Payment Mode: </span>
                <span style={{ textTransform: 'uppercase', fontWeight: 600 }}>{receipt.paymentMethod}</span>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Actions Section */}
        {invoice.paymentStatus === 'PENDING' ? (
          <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            {user?.role === 'CUSTOMER' ? (
              /* CUSTOMER ONLY: Online payment button */
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem', textAlign: 'center' }}>
                  This invoice is open. Select your preferred payment option (UPI, Card, NetBanking) below.
                </p>
                <Link
                  to={`/payments?invoiceId=${invoice.id}`}
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', padding: '1rem', fontSize: '1rem' }}
                >
                  <CreditCard size={20} />
                  <span>Choose Payment Option & Pay Bill</span>
                </Link>
              </div>
            ) : (
              /* MANAGER / APP OWNER VIEW: Manage settlement, do NOT pay customer bill */
              <div
                style={{
                  background: '#fffdf7',
                  border: '1px solid #fde68a',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.5rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1rem' }}>
                  <AlertCircle size={22} color="#d97706" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong style={{ color: '#92400e', fontSize: '1rem', display: 'block' }}>
                      Awaiting Customer Payment: ₹{Number(invoice.totalAmount).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </strong>
                    <p style={{ margin: '0.25rem 0 0 0', color: '#78350f', fontSize: '0.875rem' }}>
                      Customer <strong>{customer?.name || `Customer #${invoice.customerId}`}</strong> has not settled this bill yet. 
                      You can call the customer or record a cash/counter payment once received at the garage.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1.25rem' }}>
                  {customer?.phone && (
                    <a
                      href={`tel:${customer.phone}`}
                      className="btn btn-secondary"
                      style={{ flex: 1, minWidth: '200px', justifyContent: 'center', padding: '0.75rem', fontSize: '0.9rem' }}
                    >
                      <Phone size={16} />
                      <span>Call Customer ({customer.phone})</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleRecordOfflinePayment}
                    disabled={recordingPayment}
                    className="btn btn-primary"
                    style={{
                      flex: 2,
                      minWidth: '260px',
                      justifyContent: 'center',
                      padding: '0.75rem',
                      fontSize: '0.95rem',
                      background: '#15803d',
                      borderColor: '#15803d'
                    }}
                  >
                    <CheckCircle size={18} />
                    <span>{recordingPayment ? 'Recording Settlement...' : '✓ Record Cash / Counter Payment Received'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ marginTop: '2rem', textAlign: 'center', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 'var(--radius-md)' }}>
            <span style={{ color: '#166534', fontWeight: 700, fontSize: '0.95rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <CheckCircle size={18} /> This invoice is fully settled and cleared.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
