import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/Modal';
import { Home, Plus, Search, Trash2, Edit3, Users } from 'lucide-react';

export const Rooms = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    roomNumber: '',
    sharingType: 'Double Sharing',
    capacity: 2,
    monthlyRent: 8500,
    floor: 1,
    amenities: 'WiFi, AC, Attached Bath',
    status: 'AVAILABLE',
  });

  useEffect(() => {
    fetchRooms();
  }, [search, statusFilter]);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/rooms?search=${search}&status=${statusFilter}`);
      if (res.success) {
        setRooms(res.data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch('/rooms', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      if (res.success) {
        setSuccess('Room created successfully!');
        setIsModalOpen(false);
        fetchRooms();
        setFormData({
          roomNumber: '',
          sharingType: 'Double Sharing',
          capacity: 2,
          monthlyRent: 8500,
          floor: 1,
          amenities: 'WiFi, AC, Attached Bath',
          status: 'AVAILABLE',
        });
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteRoom = async (id, roomNumber) => {
    if (!window.confirm(`Are you sure you want to delete Room ${roomNumber}?`)) return;
    try {
      const res = await apiFetch(`/rooms/${id}`, { method: 'DELETE' });
      if (res.success) {
        setSuccess(`Room ${roomNumber} deleted.`);
        fetchRooms();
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
              placeholder="Search by Room # or Type..."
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
            <option value="AVAILABLE">Available</option>
            <option value="FULL">Full</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
        </div>

        {isAdmin && (
          <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
            <Plus size={16} /> Add New Room
          </button>
        )}
      </div>

      {success && <div className="alert-banner alert-success" style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>{success}</div>}

      {/* Room Grid Display */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
        {rooms.map((room) => (
          <div key={room.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: 800 }}>Room {room.roomNumber}</h3>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Floor {room.floor} • {room.sharingType}</div>
                </div>
                <span
                  className={`badge badge-${
                    room.status === 'AVAILABLE' ? 'success' : room.status === 'FULL' ? 'danger' : 'warning'
                  }`}
                >
                  {room.status}
                </span>
              </div>

              <div style={{ margin: '16px 0', fontSize: '13px', color: '#cbd5e1' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <Users size={14} color="#6366f1" />
                  <span>
                    Occupancy: <strong>{room.occupiedBeds} / {room.capacity} Beds</strong>
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Amenities: {room.amenities}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#10b981' }}>
                ₹{room.monthlyRent} <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 400 }}>/mo</span>
              </div>

              {isAdmin && (
                <button
                  onClick={() => handleDeleteRoom(room.id, room.roomNumber)}
                  className="btn btn-danger btn-sm"
                  title="Delete Room"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Room Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Room">
        {error && <div className="alert-banner alert-danger">{error}</div>}
        <form onSubmit={handleCreateRoom}>
          <div className="form-group">
            <label>Room Number</label>
            <input
              type="text"
              className="input-field"
              value={formData.roomNumber}
              onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
              placeholder="e.g. 105"
              required
            />
          </div>

          <div className="form-group">
            <label>Sharing Type</label>
            <select
              className="input-field"
              value={formData.sharingType}
              onChange={(e) => setFormData({ ...formData, sharingType: e.target.value })}
            >
              <option value="Single Room">Single Room</option>
              <option value="Double Sharing">Double Sharing</option>
              <option value="Triple Sharing">Triple Sharing</option>
              <option value="Four Bed Dorm">Four Bed Dorm</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Bed Capacity</label>
              <input
                type="number"
                min="1"
                className="input-field"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Monthly Rent (₹)</label>
              <input
                type="number"
                className="input-field"
                value={formData.monthlyRent}
                onChange={(e) => setFormData({ ...formData, monthlyRent: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Amenities</label>
            <input
              type="text"
              className="input-field"
              value={formData.amenities}
              onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
              placeholder="WiFi, AC, Attached Bath"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Room
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
