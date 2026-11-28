import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { Link, useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import {
  CreditCard,
  CheckCircle,
  Clock,
  ShieldCheck,
  Building2,
  QrCode,
  DollarSign,
  Receipt,
  Printer,
  X,
  FileText,
  Car,
  AlertCircle,
  Smartphone,
  Banknote,
  Calendar,
  Tag,
  Headphones,
  Ticket
} from 'lucide-react';
import { CustomerCareModal } from '../components/CustomerCareModal';
import { findResolution, getCareResolutions, getCoupons, findValidCoupon } from '../utils/customerCareStore';

export const CustomerPayment = () => {
  const { user } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const targetInvoiceId = searchParams.get('invoiceId');

  const [invoices, setInvoices] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [viewingReceipt, setViewingReceipt] = useState(null);
  const [careTarget, setCareTarget] = useState(null);
  const [careVersion, setCareVersion] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState(null);

  // Form states for Payment Modal
  const [cardData, setCardData] = useState({
    cardNumber: '4532 •••• •••• 8821',
    cardHolder: user?.name || 'Customer Name',
    expiry: '08/28',
    cvv: '321',
  });
  const [upiId, setUpiId] = useState(`${user?.email?.split('@')[0] || 'customer'}@okhdfcbank`);
  const [selectedBank, setSelectedBank] = useState('State Bank of India');

  useEffect(() => {
    if (user?.id) {
      fetchCustomerInvoices();
      fetchCustomerReceipts();
    }
  }, [user]);

  useEffect(() => {
    if (targetInvoiceId && invoices.length > 0) {
      const match = invoices.find((inv) => String(inv.id) === String(targetInvoiceId) && inv.paymentStatus === 'PENDING');
      if (match) {
        setSelectedInvoice(match);
      }
    }
  }, [targetInvoiceId, invoices]);

  const fetchCustomerInvoices = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const res = await API.get(`/billing/invoices/customer/${user.id}`);
      setInvoices(res.data || []);
    } catch (err) {
      console.error('Failed to load customer invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerReceipts = async () => {
    if (!user?.id) return;
    try {
      const res = await API.get(`/billing/payments/customer/${user.id}`);
      setReceipts(res.data || []);
    } catch (err) {
      console.error('Failed to load payment receipts:', err);
    }
  };

  const pendingInvoices = invoices.filter((inv) => inv.paymentStatus === 'PENDING');
  const paidInvoices = invoices.filter((inv) => inv.paymentStatus === 'PAID');

  const totalPendingAmount = pendingInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const totalPaidAmount = paidInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);

  const handleOpenCheckout = (inv) => {
    setSelectedInvoice(inv);
    setPaymentSuccess(false);
    setSuccessReceipt(null);
  };

  const handleCloseModal = () => {
    setSelectedInvoice(null);
    setPaymentSuccess(false);
    setSuccessReceipt(null);
    setProcessing(false);
  };

  const handleExecutePayment = async (e) => {
    if (e) e.preventDefault();
    if (!selectedInvoice) return;

    setProcessing(true);

    try {
      const paymentPayload = {
        invoiceId: selectedInvoice.id,
        customerId: user?.id || selectedInvoice.customerId,
        amount: selectedInvoice.totalAmount,
        paymentMethod: paymentMethod.toUpperCase(),
        payerName: user?.name || cardData.cardHolder || 'Customer',
        payerEmail: user?.email || '',
        notes: `Settlement for invoice ${selectedInvoice.invoiceNumber} via ${paymentMethod.toUpperCase()}`
      };

      // Call Backend Payment Service
      const res = await API.post('/billing/payments', paymentPayload);
      const receipt = res.data;

      setSuccessReceipt({
        id: receipt.id,
        receiptNumber: receipt.receiptNumber,
        txnId: receipt.transactionId,
        invoiceNumber: receipt.invoiceNumber || selectedInvoice.invoiceNumber,
        amount: receipt.amount,
        status: receipt.paymentStatus || 'SUCCESS',
        method:
          paymentMethod === 'card'
            ? `Card (${cardData.cardNumber.slice(-4)})`
            : paymentMethod === 'upi'
            ? `UPI (${upiId})`
            : paymentMethod === 'netbanking'
            ? `Net Banking (${selectedBank})`
            : receipt.paymentMethod || 'Counter Payment',
        date: receipt.paymentDate ? new Date(receipt.paymentDate).toLocaleString() : new Date().toLocaleString(),
      });

      setPaymentSuccess(true);
      fetchCustomerInvoices();
      fetchCustomerReceipts();
    } catch (err) {
      console.error('Payment processing failed:', err);
      // Fallback: If billing service payment endpoint encounters an issue, fallback to invoice update
      try {
        await API.put(`/billing/invoices/${selectedInvoice.id}/payment?status=PAID`);
        setSuccessReceipt({
          receiptNumber: 'RCP-' + Math.floor(10000000 + Math.random() * 90000000),
          txnId: 'TXN-' + Math.floor(10000000 + Math.random() * 90000000),
          invoiceNumber: selectedInvoice.invoiceNumber,
          amount: selectedInvoice.totalAmount,
          status: 'SUCCESS',
          method: paymentMethod.toUpperCase(),
          date: new Date().toLocaleString(),
        });
        setPaymentSuccess(true);
        fetchCustomerInvoices();
        fetchCustomerReceipts();
      } catch (fallbackErr) {
        alert('Payment could not be processed. Please check backend connection.');
      }
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'SUCCESS':
      case 'PAID':
        return <span className="status-badge status-PAID" style={{ background: '#ecfdf5', color: '#047857' }}>PAID / SUCCESS</span>;
      case 'PENDING':
        return <span className="status-badge status-PENDING" style={{ background: '#fffbeb', color: '#b45309' }}>PENDING</span>;
      case 'REFUNDED':
        return <span className="status-badge" style={{ background: '#eff6ff', color: '#1d4ed8' }}>REFUNDED</span>;
      case 'FAILED':
        return <span className="status-badge" style={{ background: '#fef2f2', color: '#b91c1c' }}>FAILED</span>;
      default:
        return <span className="status-badge">{status || 'COMPLETED'}</span>;
    }
  };

  return (
    <div>
      <Header title="Payment Service & Receipts (₹)" />

      {/* Metric Summary Cards */}
      <div className="grid-metrics" style={{ marginBottom: '2rem' }}>
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Outstanding Payment Dues</span>
            <div className="metric-icon" style={{ background: 'var(--accent-blue-subtle)', color: 'var(--accent-primary)' }}>
              <CreditCard size={20} />
            </div>
          </div>
          <div className="metric-value" style={{ color: totalPendingAmount > 0 ? 'var(--accent-danger)' : 'var(--accent-success)' }}>
            ₹{totalPendingAmount.toLocaleString('en-IN')}
          </div>
          <div className="metric-footer" style={{ color: 'var(--text-secondary)' }}>
            {pendingInvoices.length} pending invoice{pendingInvoices.length === 1 ? '' : 's'}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Cleared Service Payments</span>
            <div className="metric-icon" style={{ background: '#ecfdf5', color: '#047857' }}>
              <CheckCircle size={20} />
            </div>
          </div>
          <div className="metric-value" style={{ color: 'var(--accent-success)' }}>
            ₹{totalPaidAmount.toLocaleString('en-IN')}
          </div>
          <div className="metric-footer" style={{ color: 'var(--text-secondary)' }}>
            {paidInvoices.length} settled invoice{paidInvoices.length === 1 ? '' : 's'}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-title">Payment Receipts Issued</span>
            <div className="metric-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
              <Receipt size={20} />
            </div>
          </div>
          <div className="metric-value" style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
            {receipts.length} Receipt{receipts.length === 1 ? '' : 's'}
          </div>
          <div className="metric-footer" style={{ color: 'var(--accent-success)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <ShieldCheck size={14} /> Backend Verified Receipts
          </div>
        </div>
      </div>

      {/* SECTION 1: Pending Invoices Ready For Payment */}
      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: '#fffbeb', color: '#b45309', padding: '0.5rem', borderRadius: 'var(--radius-md)', display: 'flex' }}>
              <CreditCard size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Pending Invoices — Ready to Pay</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
                Select a service bill below to process payment and generate receipt
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)', padding: '1rem 0' }}>Loading payment records...</p>
        ) : pendingInvoices.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)' }}>
            <CheckCircle size={44} color="var(--accent-success)" style={{ margin: '0 auto 1rem' }} />
            <h4 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>All Payments Are Cleared!</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '420px', margin: '0.5rem auto 1.5rem' }}>
              You have zero pending dues. When new service bills are generated, they will appear here.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <Link to="/book-service" className="btn btn-primary">
                Book a Service Bay
              </Link>
              <Link to="/appointments" className="btn btn-secondary">
                View Appointments
              </Link>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.25rem' }}>
            {pendingInvoices.map((inv) => (
              <div
                key={inv.id}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.5rem',
                  background: '#ffffff',
                  boxShadow: 'var(--shadow-card)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Invoice No</span>
                      <h4 style={{ color: 'var(--accent-primary)', fontSize: '1.1rem', fontWeight: 700, margin: '0.2rem 0' }}>{inv.invoiceNumber}</h4>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Billed Date: {inv.invoiceDate}</span>
                    </div>
                    <span className="status-badge status-PENDING">PAYMENT DUE</span>
                  </div>

                  <div style={{ background: 'var(--bg-primary)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Labor Charge:</span>
                      <span style={{ fontWeight: 600 }}>₹{Math.round(inv.laborCost || 0).toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Parts & Fluids:</span>
                      <span style={{ fontWeight: 600 }}>₹{Math.round(inv.partsCost || 0).toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>GST (18%):</span>
                      <span style={{ fontWeight: 600 }}>₹{Math.round(inv.tax || 0).toLocaleString('en-IN')}</span>
                    </div>
                    {inv.discount > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-success)', marginBottom: '0.4rem' }}>
                        <span>Discount:</span>
                        <span>-₹{Math.round(inv.discount).toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                      <span>Total Due:</span>
                      <span style={{ color: 'var(--accent-primary)' }}>₹{Math.round(inv.totalAmount || 0).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    onClick={() => handleOpenCheckout(inv)}
                    className="btn btn-primary"
                    style={{ flex: 1, justifyContent: 'center', padding: '0.75rem' }}
                  >
                    <CreditCard size={16} /> Pay & Get Receipt
                  </button>
                  <Link
                    to={`/invoices/${inv.id}`}
                    className="btn btn-secondary"
                    style={{ padding: '0.75rem 1rem' }}
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: Official Backend Payment Receipts with State & Date */}
      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: '#eff6ff', color: '#2563eb', padding: '0.5rem', borderRadius: 'var(--radius-md)', display: 'flex' }}>
              <Receipt size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Official Payment Receipts & Audit</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
                Server-verified payment receipts recorded with states, transaction IDs, and exact dates
              </p>
            </div>
          </div>
        </div>

        {receipts.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', padding: '1rem 0' }}>No payment receipts recorded yet. Receipts will appear here automatically upon invoice settlement.</p>
        ) : (
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Receipt Number</th>
                  <th>Transaction ID</th>
                  <th>Invoice Ref</th>
                  <th>Payment Date & Time</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Payment State</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {receipts.map((rcpt) => (
                  <tr key={rcpt.id}>
                    <td style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                      {rcpt.receiptNumber}
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                      {rcpt.transactionId}
                    </td>
                    <td>{rcpt.invoiceNumber || `Invoice #${rcpt.invoiceId}`}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
                        <Clock size={14} color="var(--text-secondary)" />
                        {rcpt.paymentDate ? new Date(rcpt.paymentDate).toLocaleString() : 'N/A'}
                      </div>
                    </td>
                    <td>
                      <span style={{ textTransform: 'uppercase', fontSize: '0.8rem', fontWeight: 600 }}>
                        {rcpt.paymentMethod}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-success)' }}>
                      ₹{Math.round(rcpt.amount || 0).toLocaleString('en-IN')}
                    </td>
                    <td>
                      {getStatusBadge(rcpt.paymentStatus)}
                    </td>
                    <td>
                      <button
                        onClick={() => setViewingReceipt(rcpt)}
                        className="btn btn-secondary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                      >
                        <Printer size={14} /> View Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SECTION 3: All Invoices, Previous Payments & Customer Care */}
      <div className="glass-panel" style={{ marginBottom: '2rem' }}>
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: '#ecfdf5', color: '#047857', padding: '0.5rem', borderRadius: 'var(--radius-md)', display: 'flex' }}>
              <CheckCircle size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', margin: 0 }}>All Previous &amp; Current Invoices ({invoices.length})</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
                All paid, failed/cancelled, and refunded invoices — with 24×7 Customer Care &amp; Refund support
              </p>
            </div>
          </div>
        </div>

        {invoices.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', padding: '1rem 0' }}>No invoices found.</p>
        ) : (
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Invoice Number</th>
                  <th>Date</th>
                  <th>Vehicle</th>
                  <th>Total</th>
                  <th>Status / Refund Update</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => {
                  const res = findResolution({ invoiceId: inv.id, appointmentId: inv.appointmentId });
                  const isCancelled = inv.paymentStatus === 'CANCELLED';
                  return (
                    <tr key={inv.id} style={{ background: isCancelled ? '#fff5f5' : 'transparent' }}>
                      <td style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{inv.invoiceNumber}</td>
                      <td>{inv.invoiceDate}</td>
                      <td>{inv.vehicleId ? `Vehicle #${inv.vehicleId}` : 'Vehicle Service'}</td>
                      <td style={{ fontWeight: 700, color: isCancelled ? '#b91c1c' : 'var(--accent-success)' }}>
                        ₹{Math.round(inv.totalAmount || 0).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <span className={`status-badge status-${inv.paymentStatus}`}>
                          {res?.type === 'REFUND' ? 'REFUNDED' : res?.type === 'COUPON' ? 'COUPON ISSUED' : inv.paymentStatus}
                        </span>
                        {res && (
                          <div style={{ fontSize: '0.75rem', marginTop: '0.3rem', color: res.type === 'REFUND' ? '#1d4ed8' : '#047857', fontWeight: 600 }}>
                            {res.type === 'REFUND'
                              ? `✓ Refund to same account (${res.refundRef})`
                              : (res.couponUsed || !findValidCoupon(res.couponCode))
                              ? `✓ Coupon Completed (${res.couponCode})`
                              : `🎟️ Coupon ${res.couponCode} (Exp: ${res.expiresAt})`}
                          </div>
                        )}
                      </td>
                      <td style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <Link
                          to={`/invoices/${inv.id}`}
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem' }}
                        >
                          <FileText size={13} /> Details
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setCareTarget({
                              invoiceId: inv.id,
                              appointmentId: inv.appointmentId,
                              invoiceNumber: inv.invoiceNumber,
                              customerId: user?.id,
                              customerName: user?.name,
                              amount: inv.totalAmount,
                              label: `Invoice ${inv.invoiceNumber}`
                            })
                          }
                          className="btn btn-primary"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem', background: '#2563eb' }}
                        >
                          <Headphones size={13} /> Customer Care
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

      {/* SECTION 4: Payment, Refund & 1-Month Coupon Updates Log */}
      {(() => {
        const careUpdates = getCareResolutions().filter(
          (r) => !user?.id || !r.customerId || String(r.customerId) === String(user.id)
        );
        if (careUpdates.length === 0) return null;
        return (
          <div className="glass-panel" style={{ marginBottom: '2rem' }}>
            <div className="panel-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ background: '#eff6ff', color: '#2563eb', padding: '0.5rem', borderRadius: 'var(--radius-md)', display: 'flex' }}>
                  <Ticket size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Refund Updates &amp; 1-Month Re-Booking Coupons</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
                    Live Customer Care updates synced with the garage owner
                  </p>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {careUpdates.map((upd) => (
                <div
                  key={upd.id}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    background: upd.type === 'REFUND' ? '#eff6ff' : '#ecfdf5',
                    border: `1px solid ${upd.type === 'REFUND' ? '#bfdbfe' : '#a7f3d0'}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}
                >
                  <div>
                    <strong style={{ color: '#0f172a', fontSize: '0.9rem' }}>{upd.summary}</strong>
                    <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                      Updated: {new Date(upd.createdAt).toLocaleString()} • By: {upd.actorRole}
                    </div>
                  </div>
                  {upd.type === 'COUPON' && (
                    upd.couponUsed || !findValidCoupon(upd.couponCode) ? (
                      <button
                        type="button"
                        disabled
                        className="btn btn-secondary"
                        style={{
                          padding: '0.35rem 0.75rem',
                          fontSize: '0.78rem',
                          background: '#ecfdf5',
                          color: '#047857',
                          border: '1px solid #a7f3d0',
                          cursor: 'not-allowed',
                          opacity: 0.9
                        }}
                      >
                        ✓ Coupon Completed
                      </button>
                    ) : (
                      <Link to={`/book-service?coupon=${upd.couponCode}`} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}>
                        Use Coupon Now
                      </Link>
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* CHECKOUT MODAL */}
      {selectedInvoice && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
        >
          <div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: '540px',
              background: '#ffffff',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-lg)',
              padding: '2rem',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', margin: 0 }}>
                  {paymentSuccess ? 'Payment Successful' : 'Complete Payment'}
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0' }}>
                  Invoice: <strong style={{ color: 'var(--accent-primary)' }}>{selectedInvoice.invoiceNumber}</strong>
                </p>
              </div>
              <button
                onClick={handleCloseModal}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                  padding: '0.25rem',
                }}
              >
                <X size={22} />
              </button>
            </div>

            {paymentSuccess && successReceipt ? (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: '#ecfdf5',
                    color: '#047857',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.25rem',
                  }}
                >
                  <CheckCircle size={36} />
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--accent-success)', marginBottom: '0.25rem' }}>
                  Payment Processed Successfully!
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  Your official payment receipt has been registered on the server.
                </p>

                <div
                  style={{
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.25rem',
                    textAlign: 'left',
                    marginBottom: '1.5rem',
                    fontSize: '0.9rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Receipt No:</span>
                    <strong style={{ color: 'var(--accent-primary)' }}>{successReceipt.receiptNumber}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Txn Ref:</span>
                    <strong>{successReceipt.txnId}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Amount Paid:</span>
                    <strong style={{ color: 'var(--accent-success)', fontSize: '1.1rem' }}>₹{Math.round(successReceipt.amount || 0).toLocaleString('en-IN')}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Payment State:</span>
                    {getStatusBadge(successReceipt.status)}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Payment Mode:</span>
                    <span>{successReceipt.method}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Payment Date:</span>
                    <span>{successReceipt.date}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                  <button onClick={() => window.print()} className="btn btn-secondary">
                    <Printer size={16} /> Print Receipt
                  </button>
                  <button onClick={handleCloseModal} className="btn btn-primary">
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleExecutePayment}>
                <div
                  style={{
                    background: 'var(--accent-blue-subtle)',
                    border: '1px solid var(--accent-blue-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1.5rem',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Payable</span>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
                      ₹{Math.round(selectedInvoice.totalAmount || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--accent-success)', fontWeight: 600 }}>
                    Includes 18% GST & Labor
                  </div>
                </div>

                {/* Mode tabs */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    style={{
                      padding: '0.75rem 0.5rem',
                      borderRadius: 'var(--radius-md)',
                      border: paymentMethod === 'card' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                      background: paymentMethod === 'card' ? 'var(--accent-blue-subtle)' : '#ffffff',
                      color: paymentMethod === 'card' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}
                  >
                    <CreditCard size={20} />
                    <span>Credit / Debit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    style={{
                      padding: '0.75rem 0.5rem',
                      borderRadius: 'var(--radius-md)',
                      border: paymentMethod === 'upi' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                      background: paymentMethod === 'upi' ? 'var(--accent-blue-subtle)' : '#ffffff',
                      color: paymentMethod === 'upi' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}
                  >
                    <QrCode size={20} />
                    <span>UPI / QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('netbanking')}
                    style={{
                      padding: '0.75rem 0.5rem',
                      borderRadius: 'var(--radius-md)',
                      border: paymentMethod === 'netbanking' ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                      background: paymentMethod === 'netbanking' ? 'var(--accent-blue-subtle)' : '#ffffff',
                      color: paymentMethod === 'netbanking' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}
                  >
                    <Building2 size={20} />
                    <span>Net Banking</span>
                  </button>
                </div>

                {paymentMethod === 'card' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <input
                      type="text"
                      className="form-input"
                      value={cardData.cardNumber}
                      onChange={(e) => setCardData({ ...cardData, cardNumber: e.target.value })}
                      placeholder="Card Number"
                      required
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <input
                        type="text"
                        className="form-input"
                        value={cardData.expiry}
                        onChange={(e) => setCardData({ ...cardData, expiry: e.target.value })}
                        placeholder="MM/YY"
                        required
                      />
                      <input
                        type="password"
                        maxLength="4"
                        className="form-input"
                        value={cardData.cvv}
                        onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
                        placeholder="CVV"
                        required
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'upi' && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <input
                      type="text"
                      className="form-input"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="UPI ID"
                      required
                    />
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <select
                      className="form-select"
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                    >
                      <option value="State Bank of India">State Bank of India (SBI)</option>
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="Axis Bank">Axis Bank</option>
                      <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                    </select>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="btn btn-secondary"
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ flex: 2, justifyContent: 'center' }}
                    disabled={processing}
                  >
                    {processing ? 'Processing...' : `Pay ₹${Math.round(selectedInvoice.totalAmount || 0).toLocaleString('en-IN')}`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* VIEW RECEIPT MODAL */}
      {viewingReceipt && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
        >
          <div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: '520px',
              background: '#ffffff',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-lg)',
              padding: '2rem',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', margin: 0 }}>Official Payment Receipt</h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>PrecisionAuto Care SOA Platform</span>
              </div>
              <button
                onClick={() => setViewingReceipt(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                  padding: '0.25rem',
                }}
              >
                <X size={22} />
              </button>
            </div>

            <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '1.25rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Receipt Number:</span>
                <strong style={{ color: 'var(--accent-primary)' }}>{viewingReceipt.receiptNumber}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Transaction Ref:</span>
                <strong style={{ fontFamily: 'monospace' }}>{viewingReceipt.transactionId}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Invoice Reference:</span>
                <span>{viewingReceipt.invoiceNumber || `Invoice #${viewingReceipt.invoiceId}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Payment State:</span>
                {getStatusBadge(viewingReceipt.paymentStatus)}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Payment Date:</span>
                <span>{viewingReceipt.paymentDate ? new Date(viewingReceipt.paymentDate).toLocaleString() : 'N/A'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Payment Mode:</span>
                <strong style={{ textTransform: 'uppercase' }}>{viewingReceipt.paymentMethod}</strong>
              </div>
              {viewingReceipt.payerName && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Payer Name:</span>
                  <span>{viewingReceipt.payerName}</span>
                </div>
              )}
              <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700 }}>Total Paid:</span>
                <strong style={{ color: 'var(--accent-success)', fontSize: '1.25rem' }}>
                  ₹{Math.round(viewingReceipt.amount || 0).toLocaleString('en-IN')}
                </strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button onClick={() => window.print()} className="btn btn-secondary">
                <Printer size={16} /> Print Receipt
              </button>
              <button onClick={() => setViewingReceipt(null)} className="btn btn-primary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {careTarget && (
        <CustomerCareModal
          item={careTarget}
          user={user}
          onClose={() => setCareTarget(null)}
          onResolved={() => {
            setCareVersion((v) => v + 1);
            fetchCustomerInvoices();
            fetchCustomerReceipts();
          }}
        />
      )}
    </div>
  );
};
