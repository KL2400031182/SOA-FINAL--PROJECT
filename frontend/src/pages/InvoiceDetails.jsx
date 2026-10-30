import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Header } from '../components/Header';
import API from '../api/axios';
import { FileText, ArrowLeft, Printer, CheckCircle, CreditCard } from 'lucide-react';

export const InvoiceDetails = () => {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoice();
  }, [id]);

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/billing/invoices/${id}`);
      setInvoice(res.data);

      try {
        const rcptRes = await API.get(`/billing/payments/invoice/${id}`);
        if (rcptRes.data && rcptRes.data.length > 0) {
          setReceipt(rcptRes.data[0]);
        }
      } catch (e) {
        // No receipt yet or optional
      }
    } catch (err) {
      console.error('Failed to load invoice:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async () => {
    try {
      await API.put(`/billing/invoices/${id}/payment?status=PAID`);
      fetchInvoice();
    } catch (err) {
      alert('Failed to process payment.');
    }
  };

  if (loading) return <div>Loading invoice details...</div>;
  if (!invoice) return <div>Invoice not found.</div>;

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
            <h2 style={{ color: 'var(--accent-primary)', fontSize: '1.5rem' }}>PrecisionAuto Care</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Official Service & Garage Invoice</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h3>INVOICE</h3>
            <p style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>{invoice.invoiceNumber}</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Date: {invoice.invoiceDate}</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          <div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Billed To:</span>
            <p style={{ fontWeight: 600, fontSize: '1rem', marginTop: '0.25rem' }}>Customer #{invoice.customerId}</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Vehicle ID: #{invoice.vehicleId}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Payment Status:</span>
            <div style={{ marginTop: '0.25rem' }}>
              <span className={`status-badge status-${invoice.paymentStatus}`} style={{ fontSize: '0.9rem', padding: '0.4rem 1rem' }}>
                {invoice.paymentStatus}
              </span>
            </div>
          </div>
        </div>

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

        <div style={{ borderTop: '2px solid var(--accent-primary)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '1.25rem', fontWeight: 700 }}>Total Billed Amount:</span>
          <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
            ₹{invoice.totalAmount ? Number(invoice.totalAmount).toLocaleString('en-IN') : '0'}
          </span>
        </div>

        {receipt && (
          <div style={{ marginTop: '2rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)', padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle size={18} color="var(--accent-success)" />
                <strong style={{ color: 'var(--accent-primary)', fontSize: '1rem' }}>Official Payment Receipt</strong>
              </div>
              <span className="status-badge" style={{ background: '#ecfdf5', color: '#047857' }}>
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

        {invoice.paymentStatus === 'PENDING' && (
          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
            <Link
              to={`/payments?invoiceId=${invoice.id}`}
              className="btn btn-primary"
              style={{ flex: 1, justifyContent: 'center', padding: '1rem', fontSize: '1rem' }}
            >
              <CreditCard size={20} />
              <span>Choose Payment Option & Settle Bill</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
