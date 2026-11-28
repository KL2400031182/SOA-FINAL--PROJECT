import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { saveRefundResolution, saveCouponResolution } from '../utils/customerCareStore';
import { Headphones, Banknote, Ticket, CheckCircle, X, Copy, ArrowRight } from 'lucide-react';

/**
 * Customer Care & Refund Resolution Modal.
 * Offers two options:
 *  1) Refund to the same payment account (with live status update)
 *  2) Instant 1-month expiry Re-Booking Coupon
 */
export const CustomerCareModal = ({ item, user, onClose, onResolved }) => {
  const navigate = useNavigate();
  const [selectedOption, setSelectedOption] = useState('refund'); // 'refund' | 'coupon'
  const [accountHint, setAccountHint] = useState(
    item?.accountHint || 'Original Payment Account (UPI / Card / Bank)'
  );
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!item) return null;

  const amount = Math.round(Number(item.amount) || 0) || 1500;

  const handleConfirm = async () => {
    setProcessing(true);
    try {
      if (selectedOption === 'refund') {
        // Update backend invoice status if invoiceId is present
        if (item.invoiceId) {
          await API.put(`/billing/invoices/${item.invoiceId}/payment?status=CANCELLED`).catch(() => {});
        }
        const entry = saveRefundResolution({
          appointmentId: item.appointmentId,
          invoiceId: item.invoiceId,
          recordId: item.recordId,
          invoiceNumber: item.invoiceNumber,
          customerId: item.customerId || user?.id,
          customerName: item.customerName || user?.name || 'Customer',
          amount,
          accountHint,
          actorRole: user?.role || 'CUSTOMER'
        });
        setResult(entry);
        if (onResolved) onResolved(entry);
      } else {
        if (item.invoiceId) {
          await API.put(`/billing/invoices/${item.invoiceId}/payment?status=CANCELLED`).catch(() => {});
        }
        const { entry } = saveCouponResolution({
          appointmentId: item.appointmentId,
          invoiceId: item.invoiceId,
          recordId: item.recordId,
          invoiceNumber: item.invoiceNumber,
          customerId: item.customerId || user?.id,
          customerName: item.customerName || user?.name || 'Customer',
          amount,
          actorRole: user?.role || 'CUSTOMER'
        });
        setResult(entry);
        if (onResolved) onResolved(entry);
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleCopyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.58)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1100,
        padding: '1rem'
      }}
    >
      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '520px',
          background: '#ffffff',
          padding: '1.75rem',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.22)',
          position: 'relative'
        }}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: '#f1f5f9',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#475569'
          }}
        >
          <X size={16} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <div style={{ background: '#eff6ff', color: '#2563eb', padding: '0.6rem', borderRadius: '50%' }}>
            <Headphones size={22} />
          </div>
          <div>
            <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.15rem' }}>
              PrecisionAuto Customer Care &amp; Refund
            </h3>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {item.label || `Ref #${item.invoiceNumber || item.appointmentId || item.recordId}`} • Amount:{' '}
              <strong>₹{amount.toLocaleString('en-IN')}</strong>
            </p>
          </div>
        </div>

        {!result ? (
          <>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              We sincerely apologize for any inconvenience. Please choose how you would like us to resolve this payment:
            </p>

            {/* Option 1: Refund to same account */}
            <div
              onClick={() => setSelectedOption('refund')}
              style={{
                border: selectedOption === 'refund' ? '2px solid #2563eb' : '1px solid var(--border-color)',
                background: selectedOption === 'refund' ? '#eff6ff' : '#ffffff',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                marginBottom: '0.85rem',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                <Banknote size={18} color="#2563eb" />
                <strong style={{ color: '#0f172a' }}>Option 1: Refund Money to Same Account</strong>
              </div>
              <p style={{ margin: '0 0 0.6rem 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Full refund of <strong>₹{amount.toLocaleString('en-IN')}</strong> sent back to your original payment account with instant status tracking.
              </p>
              {selectedOption === 'refund' && (
                <input
                  type="text"
                  className="form-input"
                  value={accountHint}
                  onChange={(e) => setAccountHint(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  placeholder="Confirm account / UPI / Card ending"
                  style={{ width: '100%', fontSize: '0.82rem', background: '#ffffff' }}
                />
              )}
            </div>

            {/* Option 2: 1-Month Re-Booking Coupon */}
            <div
              onClick={() => setSelectedOption('coupon')}
              style={{
                border: selectedOption === 'coupon' ? '2px solid #059669' : '1px solid var(--border-color)',
                background: selectedOption === 'coupon' ? '#ecfdf5' : '#ffffff',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                marginBottom: '1.25rem',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                <Ticket size={18} color="#059669" />
                <strong style={{ color: '#0f172a' }}>Option 2: Re-Booking Coupon (1-Month Expiry)</strong>
              </div>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Get an instant <strong>₹{amount.toLocaleString('en-IN')}</strong> credit coupon valid for{' '}
                <strong>1 full month</strong> to re-book any service bay immediately.
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button type="button" onClick={onClose} className="btn btn-secondary" disabled={processing}>
                Close
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="btn btn-primary"
                disabled={processing}
              >
                {processing
                  ? 'Processing...'
                  : selectedOption === 'refund'
                  ? 'Confirm Refund to Same Account'
                  : 'Generate 1-Month Coupon'}
              </button>
            </div>
          </>
        ) : (
          <div style={{ padding: '0.5rem 0' }}>
            <div
              style={{
                background: result.type === 'REFUND' ? '#eff6ff' : '#ecfdf5',
                border: `1px solid ${result.type === 'REFUND' ? '#bfdbfe' : '#a7f3d0'}`,
                borderRadius: 'var(--radius-md)',
                padding: '1.15rem',
                marginBottom: '1.25rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <CheckCircle size={20} color={result.type === 'REFUND' ? '#2563eb' : '#059669'} />
                <strong style={{ color: '#0f172a', fontSize: '1rem' }}>
                  {result.type === 'REFUND' ? 'Refund Update Confirmed!' : '1-Month Re-Booking Coupon Issued!'}
                </strong>
              </div>
              <p style={{ margin: '0 0 0.6rem 0', fontSize: '0.88rem', color: '#334155' }}>
                {result.summary}
              </p>

              {result.type === 'COUPON' && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: '#ffffff',
                    padding: '0.65rem 0.9rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px dashed #059669',
                    marginTop: '0.5rem'
                  }}
                >
                  <div>
                    <div style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '1.05rem', color: '#047857' }}>
                      {result.couponCode}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                      Valid until: <strong>{result.expiresAt}</strong> (1 Month)
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(result.couponCode)}
                    className="btn btn-secondary"
                    style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
                  >
                    <Copy size={13} /> {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button type="button" onClick={onClose} className="btn btn-secondary">
                Done
              </button>
              {result.type === 'COUPON' && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(`/book-service?coupon=${result.couponCode}`);
                  }}
                  className="btn btn-primary"
                >
                  Re-Book with Coupon <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
