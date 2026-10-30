import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Header } from '../components/Header';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { FileText, Eye, DollarSign, CreditCard } from 'lucide-react';

export const InvoiceList = () => {
  const { user } = useContext(AuthContext);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
  }, [user]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const url = user?.role === 'CUSTOMER' ? `/billing/invoices/customer/${user.id}` : '/billing/invoices';
      const res = await API.get(url);
      setInvoices(res.data || []);
    } catch (err) {
      console.error('Failed to fetch invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header title="Billing & Dynamic Invoices" />

      <div className="glass-panel">
        <div className="panel-header">
          <h3>Generated Garage Invoices ({invoices.length})</h3>
        </div>

        {loading ? (
          <p>Loading invoice records...</p>
        ) : invoices.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No invoices generated yet.</p>
        ) : (
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Invoice No</th>
                  <th>Date</th>
                  <th>Customer ID</th>
                  <th>Labor Cost</th>
                  <th>Parts Cost</th>
                  <th>Tax (18%)</th>
                  <th>Total Amount</th>
                  <th>Payment Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{inv.invoiceNumber}</td>
                    <td>{inv.invoiceDate}</td>
                    <td>Cust #{inv.customerId}</td>
                    <td>₹{inv.laborCost ? Number(inv.laborCost).toLocaleString('en-IN') : '0'}</td>
                    <td>₹{inv.partsCost ? Number(inv.partsCost).toLocaleString('en-IN') : '0'}</td>
                    <td>₹{inv.tax ? Number(inv.tax).toLocaleString('en-IN') : '0'}</td>
                    <td style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--accent-primary)' }}>₹{inv.totalAmount ? Number(inv.totalAmount).toLocaleString('en-IN') : '0'}</td>
                    <td>
                      <span className={`status-badge status-${inv.paymentStatus}`}>{inv.paymentStatus}</span>
                    </td>
                    <td style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      {inv.paymentStatus === 'PENDING' && (
                        <Link to={`/payments?invoiceId=${inv.id}`} className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                          <CreditCard size={14} /> Pay Now
                        </Link>
                      )}
                      <Link to={`/invoices/${inv.id}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                        <Eye size={14} /> Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
