import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/Modal';
import { UserCheck, Plus, LogOut, Search } from 'lucide-react';

export const Visitors = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [visitors, setVisitors] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeOnly, setActiveOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    userId: '',
    visitorName: '',
    visitorPhone: '',
    relation: 'Friend',
    notes: 'Visiting hostel',
  });

  useEffect(() => {
    fetchVisitors();
    if (isAdmin) fetchTenants();
  }, [activeOnly, search]);

  const fetchVisitors = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/visitors?active=${activeOnly}&search=${search}`);
      if (res.success) {
        setVisitors(res.data);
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

  const handleCreateEntry = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch('/visitors/entry', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      if (res.success) {
        setSuccess('Visitor entry logged successfully!');
        setIsModalOpen(false);
        fetchVisitors();
        setFormData({
          userId: '',
          visitorName: '',
          visitorPhone: '',
          relation: 'Friend',
          notes: '',
        });
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMarkExit = async (id, visitorName) => {
    try {
      const res = await apiFetch(`/visitors/exit/${id}`, { method: 'PUT' });
      if (res.success) {
        setSuccess(`Visitor ${visitorName} exit recorded.`);
        fetchVisitors();
      }
    } catch (err) {
      alert(err.message);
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
              placeholder="Search visitor or tenant..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={activeOnly}
              onChange={(e) => setActiveOnly(e.target.checked)}
            />
            Show Currently Inside Only
          </label>
        </div>

        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
          <Plus size={16} /> Log Visitor Entry
        </button>
      </div>

      {success && <div className="alert-banner alert-success" style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>{success}</div>}

      <div className="table-wrapper">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Visitor Name</th>
              <th>Phone</th>
              <th>Relation</th>
              <th>Visiting Student</th>
              <th>Entry Time</th>
              <th>Exit Time</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visitors.map((v) => (
              <tr key={v.id}>
                <td><strong>{v.visitorName}</strong></td>
                <td>{v.visitorPhone}</td>
                <td>{v.relation}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{v.tenant?.name}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                    {v.tenant?.allocations[0]?.room ? `Room ${v.tenant.allocations[0].room.roomNumber}` : 'Hostel Resident'}
                  </div>
                </td>
                <td>{new Date(v.entryTime).toLocaleString()}</td>
                <td>{v.exitTime ? new Date(v.exitTime).toLocaleString() : '-'}</td>
                <td>
                  <span className={`badge badge-${v.exitTime ? 'info' : 'warning'}`}>
                    {v.exitTime ? 'EXITED' : 'INSIDE'}
                  </span>
                </td>
                <td>
                  {!v.exitTime && (
                    <button
                      onClick={() => handleMarkExit(v.id, v.visitorName)}
                      className="btn btn-secondary btn-sm"
                    >
                      <LogOut size={14} /> Mark Exit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Log Visitor Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log Visitor Entry">
        {error && <div className="alert-banner alert-danger">{error}</div>}
        <form onSubmit={handleCreateEntry}>
          {isAdmin && (
            <div className="form-group">
              <label>Student Being Visited *</label>
              <select
                className="input-field"
                value={formData.userId}
                onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                required
              >
                <option value="">-- Choose Student --</option>
                {tenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.email})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Visitor Name *</label>
              <input
                type="text"
                className="input-field"
                value={formData.visitorName}
                onChange={(e) => setFormData({ ...formData, visitorName: e.target.value })}
                placeholder="e.g. Ramesh Kumar"
                required
              />
            </div>
            <div className="form-group">
              <label>Visitor Phone *</label>
              <input
                type="text"
                className="input-field"
                value={formData.visitorPhone}
                onChange={(e) => setFormData({ ...formData, visitorPhone: e.target.value })}
                placeholder="+91 9876543210"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Relation *</label>
            <select
              className="input-field"
              value={formData.relation}
              onChange={(e) => setFormData({ ...formData, relation: e.target.value })}
            >
              <option value="Parent">Parent (Father / Mother)</option>
              <option value="Sibling">Sibling (Brother / Sister)</option>
              <option value="Relative">Relative</option>
              <option value="Friend">Friend</option>
              <option value="Delivery / Vendor">Delivery / Vendor</option>
            </select>
          </div>

          <div className="form-group">
            <label>Purpose / Notes</label>
            <input
              type="text"
              className="input-field"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. Weekend visit"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Log Visitor
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
