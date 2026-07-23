import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { Modal } from '../components/Modal';
import { KeyRound, Plus, LogOut, Calendar } from 'lucide-react';

export const Allocations = () => {
  const [allocations, setAllocations] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    userId: '',
    roomId: '',
    bedNumber: 1,
    notes: 'Checked in by Admin',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [allocRes, roomRes, tenantRes] = await Promise.all([
        apiFetch('/allocations/history'),
        apiFetch('/rooms?status=AVAILABLE'),
        apiFetch('/tenants'),
      ]);

      if (allocRes.success) setAllocations(allocRes.data);
      if (roomRes.success) setAvailableRooms(roomRes.data);
      if (tenantRes.success) setTenants(tenantRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch('/allocations/check-in', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      if (res.success) {
        setSuccess(res.message);
        setIsModalOpen(false);
        fetchData();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCheckOut = async (allocationId) => {
    if (!window.confirm('Are you sure you want to check-out this tenant?')) return;
    try {
      const res = await apiFetch(`/allocations/check-out/${allocationId}`, {
        method: 'POST',
      });
      if (res.success) {
        setSuccess(res.message);
        fetchData();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="filter-bar" style={{ justifyContent: 'flex-end' }}>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
          <Plus size={16} /> Check-In Student to Room
        </button>
      </div>

      {success && <div className="alert-banner alert-success" style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>{success}</div>}

      <div className="table-wrapper">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Tenant</th>
              <th>Room Allocated</th>
              <th>Bed #</th>
              <th>Check-in Date</th>
              <th>Check-out Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {allocations.map((alloc) => (
              <tr key={alloc.id}>
                <td>
                  <div style={{ fontWeight: 700 }}>{alloc.user?.name}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>{alloc.user?.email}</div>
                </td>
                <td>
                  <strong style={{ color: '#818cf8' }}>Room {alloc.room?.roomNumber}</strong> ({alloc.room?.sharingType})
                </td>
                <td>Bed #{alloc.bedNumber}</td>
                <td>{new Date(alloc.checkInDate).toLocaleDateString()}</td>
                <td>{alloc.checkOutDate ? new Date(alloc.checkOutDate).toLocaleDateString() : 'Active'}</td>
                <td>
                  <span className={`badge badge-${alloc.status === 'ACTIVE' ? 'success' : 'info'}`}>
                    {alloc.status}
                  </span>
                </td>
                <td>
                  {alloc.status === 'ACTIVE' && (
                    <button
                      onClick={() => handleCheckOut(alloc.id)}
                      className="btn btn-danger btn-sm"
                    >
                      <LogOut size={14} /> Check-Out
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal for Room Check-in */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Student Check-In / Room Allocation">
        {error && <div className="alert-banner alert-danger">{error}</div>}
        <form onSubmit={handleCheckIn}>
          <div className="form-group">
            <label>Select Student / Tenant</label>
            <select
              className="input-field"
              value={formData.userId}
              onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
              required
            >
              <option value="">-- Choose Tenant --</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.email}) {t.currentRoom ? `- Currently Room ${t.currentRoom.roomNumber}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Select Available Room</label>
            <select
              className="input-field"
              value={formData.roomId}
              onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
              required
            >
              <option value="">-- Choose Room --</option>
              {availableRooms.map((r) => (
                <option key={r.id} value={r.id}>
                  Room {r.roomNumber} ({r.sharingType} - ₹{r.monthlyRent}/mo - {r.availableBeds} beds left)
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Bed Number</label>
            <input
              type="number"
              min="1"
              max="6"
              className="input-field"
              value={formData.bedNumber}
              onChange={(e) => setFormData({ ...formData, bedNumber: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Check-in Notes</label>
            <input
              type="text"
              className="input-field"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. Deposit received"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Confirm Check-In
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
