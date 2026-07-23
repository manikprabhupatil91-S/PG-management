import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/Modal';
import { CreditCard, AlertCircle, CheckCircle, Plus, Search } from 'lucide-react';

export const Payments = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Record Payment Form State
  const [recordForm, setRecordForm] = useState({
    paymentMethod: 'UPI',
    transactionId: '',
    notes: 'Paid via mobile banking',
  });

  // Generate Bill Form State
  const [billForm, setBillForm] = useState({
    userId: '',
    monthYear: 'August 2026',
    amount: 8500,
    dueDate: '2026-08-05',
    notes: 'Monthly rent invoice',
  });

  useEffect(() => {
    fetchPayments();
    if (isAdmin) fetchTenants();
  }, [statusFilter, search]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/payments?status=${statusFilter}&search=${search}`);
      if (res.success) {
        setPayments(res.data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTenants = async () => {
    try {
      const res = await apiFetch('/tenants');
      if (res.success) setTenants(res.data);
    } catch (err) {}
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch(`/payments/record/${selectedPayment.id}`, {
        method: 'POST',
        body: JSON.stringify({
          status: 'PAID',
          paymentMethod: recordForm.paymentMethod,
          transactionId: recordForm.transactionId || `TXN-${Date.now()}`,
          notes: recordForm.notes,
        }),
      });
      if (res.success) {
        setSuccess(`Payment recorded for ${selectedPayment.user?.name}`);
        setIsRecordModalOpen(false);
        fetchPayments();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateBill = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch('/payments/create-bill', {
        method: 'POST',
        body: JSON.stringify(billForm),
      });
      if (res.success) {
        setSuccess('Rent invoice generated successfully!');
        setIsBillModalOpen(false);
        fetchPayments();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const pendingCount = payments.filter((p) => p.status === 'PENDING' || p.status === 'OVERDUE').length;
  const pendingTotal = payments
    .filter((p) => p.status === 'PENDING' || p.status === 'OVERDUE')
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div>
      {/* Alert Banner */}
      {pendingCount > 0 && (
        <div className="alert-banner alert-danger">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertCircle size={20} />
            <div>
              <strong>Pending Rent Alerts:</strong> {pendingCount} payment(s) currently outstanding totaling ₹{pendingTotal.toLocaleString()}.
            </div>
          </div>
        </div>
      )}

      <div className="filter-bar">
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div className="search-box">
            <Search size={16} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search month, tenant, TXN #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="input-field"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Payment Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="OVERDUE">Overdue</option>
          </select>
        </div>

        {isAdmin && (
          <button onClick={() => setIsBillModalOpen(true)} className="btn btn-primary">
            <Plus size={16} /> Generate Rent Invoice
          </button>
        )}
      </div>

      {success && <div className="alert-banner alert-success" style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>{success}</div>}

      <div className="table-wrapper">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Tenant</th>
              <th>Month / Year</th>
              <th>Rent Amount</th>
              <th>Due Date</th>
              <th>Paid Date</th>
              <th>Payment Method / TXN</th>
              <th>Status</th>
              {isAdmin && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id}>
                <td>
                  <div style={{ fontWeight: 700 }}>{p.user?.name}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>{p.user?.email}</div>
                </td>
                <td><strong>{p.monthYear}</strong></td>
                <td><strong style={{ color: '#10b981' }}>₹{p.amount}</strong></td>
                <td>{new Date(p.dueDate).toLocaleDateString()}</td>
                <td>{p.paidDate ? new Date(p.paidDate).toLocaleDateString() : '-'}</td>
                <td>
                  {p.paymentMethod ? (
                    <div>
                      <div style={{ fontSize: '13px' }}>{p.paymentMethod}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>{p.transactionId || '-'}</div>
                    </div>
                  ) : (
                    '-'
                  )}
                </td>
                <td>
                  <span
                    className={`badge badge-${
                      p.status === 'PAID' ? 'success' : p.status === 'OVERDUE' ? 'danger' : 'warning'
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                {isAdmin && (
                  <td>
                    {p.status !== 'PAID' && (
                      <button
                        onClick={() => {
                          setSelectedPayment(p);
                          setIsRecordModalOpen(true);
                        }}
                        className="btn btn-primary btn-sm"
                      >
                        <CheckCircle size={14} /> Record Payment
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Record Payment Modal */}
      <Modal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        title={`Record Rent Payment - ${selectedPayment?.user?.name}`}
      >
        {error && <div className="alert-banner alert-danger">{error}</div>}
        <form onSubmit={handleRecordPayment}>
          <div style={{ marginBottom: '16px', background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '8px' }}>
            <div style={{ fontSize: '13px', color: '#94a3b8' }}>Month: {selectedPayment?.monthYear}</div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: '#10b981' }}>
              Amount: ₹{selectedPayment?.amount}
            </div>
          </div>

          <div className="form-group">
            <label>Payment Method</label>
            <select
              className="input-field"
              value={recordForm.paymentMethod}
              onChange={(e) => setRecordForm({ ...recordForm, paymentMethod: e.target.value })}
            >
              <option value="UPI">UPI / GPay / PhonePe</option>
              <option value="Bank Transfer">Bank Transfer (NEFT/IMPS)</option>
              <option value="Cash">Cash</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>

          <div className="form-group">
            <label>Transaction ID / Ref #</label>
            <input
              type="text"
              className="input-field"
              value={recordForm.transactionId}
              onChange={(e) => setRecordForm({ ...recordForm, transactionId: e.target.value })}
              placeholder="e.g. UPI-9988776655"
            />
          </div>

          <div className="form-group">
            <label>Notes</label>
            <input
              type="text"
              className="input-field"
              value={recordForm.notes}
              onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => setIsRecordModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Confirm Payment
            </button>
          </div>
        </form>
      </Modal>

      {/* Generate Bill Modal */}
      <Modal isOpen={isBillModalOpen} onClose={() => setIsBillModalOpen(false)} title="Generate Rent Invoice">
        {error && <div className="alert-banner alert-danger">{error}</div>}
        <form onSubmit={handleCreateBill}>
          <div className="form-group">
            <label>Select Tenant</label>
            <select
              className="input-field"
              value={billForm.userId}
              onChange={(e) => setBillForm({ ...billForm, userId: e.target.value })}
              required
            >
              <option value="">-- Choose Tenant --</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.email})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Month & Year</label>
              <input
                type="text"
                className="input-field"
                value={billForm.monthYear}
                onChange={(e) => setBillForm({ ...billForm, monthYear: e.target.value })}
                placeholder="e.g. August 2026"
                required
              />
            </div>
            <div className="form-group">
              <label>Rent Amount (₹)</label>
              <input
                type="number"
                className="input-field"
                value={billForm.amount}
                onChange={(e) => setBillForm({ ...billForm, amount: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Due Date</label>
            <input
              type="date"
              className="input-field"
              value={billForm.dueDate}
              onChange={(e) => setBillForm({ ...billForm, dueDate: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => setIsBillModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Generate Invoice
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
