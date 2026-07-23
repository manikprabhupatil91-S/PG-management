import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/Modal';
import { MessageSquareWarning, Plus, Search, CheckCircle, Clock } from 'lucide-react';

export const Complaints = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Submit Complaint Form State
  const [submitForm, setSubmitForm] = useState({
    title: '',
    category: 'Plumbing',
    description: '',
    priority: 'MEDIUM',
  });

  // Admin Update Form State
  const [updateForm, setUpdateForm] = useState({
    status: 'IN_PROGRESS',
    adminNotes: '',
  });

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, search]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/complaints?status=${statusFilter}&search=${search}`);
      if (res.success) {
        setComplaints(res.data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch('/complaints', {
        method: 'POST',
        body: JSON.stringify(submitForm),
      });
      if (res.success) {
        setSuccess('Complaint ticket raised successfully!');
        setIsSubmitModalOpen(false);
        fetchComplaints();
        setSubmitForm({ title: '', category: 'Plumbing', description: '', priority: 'MEDIUM' });
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch(`/complaints/${selectedComplaint.id}/status`, {
        method: 'PUT',
        body: JSON.stringify(updateForm),
      });
      if (res.success) {
        setSuccess('Complaint status updated!');
        setIsUpdateModalOpen(false);
        fetchComplaints();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="filter-bar">
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div className="search-box">
            <Search size={16} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search complaints, category..."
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
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        <button onClick={() => setIsSubmitModalOpen(true)} className="btn btn-primary">
          <Plus size={16} /> Raise New Complaint
        </button>
      </div>

      {success && <div className="alert-banner alert-success" style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>{success}</div>}

      <div className="table-wrapper">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Reported By</th>
              <th>Issue Title</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Reported On</th>
              <th>Status</th>
              {isAdmin && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {complaints.map((c) => (
              <tr key={c.id}>
                <td>#CMP-{c.id}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{c.tenant?.name}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                    {c.tenant?.allocations[0]?.room ? `Room ${c.tenant.allocations[0].room.roomNumber}` : 'Tenant'}
                  </div>
                </td>
                <td>
                  <div style={{ fontWeight: 700 }}>{c.title}</div>
                  <div style={{ fontSize: '12px', color: '#cbd5e1' }}>{c.description}</div>
                  {c.adminNotes && (
                    <div style={{ fontSize: '11px', color: '#818cf8', marginTop: '4px' }}>
                      Admin Response: {c.adminNotes}
                    </div>
                  )}
                </td>
                <td><span className="badge badge-info">{c.category}</span></td>
                <td>
                  <span className={`badge badge-${c.priority === 'HIGH' ? 'danger' : c.priority === 'MEDIUM' ? 'warning' : 'info'}`}>
                    {c.priority}
                  </span>
                </td>
                <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                <td>
                  <span className={`badge badge-${c.status === 'RESOLVED' ? 'success' : c.status === 'OPEN' ? 'danger' : 'warning'}`}>
                    {c.status}
                  </span>
                </td>
                {isAdmin && (
                  <td>
                    <button
                      onClick={() => {
                        setSelectedComplaint(c);
                        setUpdateForm({ status: c.status, adminNotes: c.adminNotes || '' });
                        setIsUpdateModalOpen(true);
                      }}
                      className="btn btn-secondary btn-sm"
                    >
                      Update Status
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Submit Complaint Modal */}
      <Modal isOpen={isSubmitModalOpen} onClose={() => setIsSubmitModalOpen(false)} title="Raise Maintenance / Complaint Ticket">
        {error && <div className="alert-banner alert-danger">{error}</div>}
        <form onSubmit={handleSubmitComplaint}>
          <div className="form-group">
            <label>Issue Title *</label>
            <input
              type="text"
              className="input-field"
              value={submitForm.title}
              onChange={(e) => setSubmitForm({ ...submitForm, title: e.target.value })}
              placeholder="e.g. Tap leaking in Room 101"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Category *</label>
              <select
                className="input-field"
                value={submitForm.category}
                onChange={(e) => setSubmitForm({ ...submitForm, category: e.target.value })}
              >
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical / AC</option>
                <option value="WiFi">WiFi / Internet</option>
                <option value="Cleaning">Cleaning & Hygiene</option>
                <option value="Food">Food / Mess</option>
                <option value="Other">Other Maintenance</option>
              </select>
            </div>

            <div className="form-group">
              <label>Priority</label>
              <select
                className="input-field"
                value={submitForm.priority}
                onChange={(e) => setSubmitForm({ ...submitForm, priority: e.target.value })}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High (Urgent)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Detailed Description *</label>
            <textarea
              className="input-field"
              style={{ minHeight: '90px', fontFamily: 'inherit' }}
              value={submitForm.description}
              onChange={(e) => setSubmitForm({ ...submitForm, description: e.target.value })}
              placeholder="Provide details about the issue..."
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => setIsSubmitModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Submit Ticket
            </button>
          </div>
        </form>
      </Modal>

      {/* Admin Update Status Modal */}
      <Modal isOpen={isUpdateModalOpen} onClose={() => setIsUpdateModalOpen(false)} title={`Update Complaint #${selectedComplaint?.id}`}>
        {error && <div className="alert-banner alert-danger">{error}</div>}
        <form onSubmit={handleUpdateStatus}>
          <div className="form-group">
            <label>Update Status</label>
            <select
              className="input-field"
              value={updateForm.status}
              onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}
            >
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>

          <div className="form-group">
            <label>Admin Response Notes</label>
            <textarea
              className="input-field"
              style={{ minHeight: '80px', fontFamily: 'inherit' }}
              value={updateForm.adminNotes}
              onChange={(e) => setUpdateForm({ ...updateForm, adminNotes: e.target.value })}
              placeholder="e.g. Electrician assigned. Issue fixed on July 24."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => setIsUpdateModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Status
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
