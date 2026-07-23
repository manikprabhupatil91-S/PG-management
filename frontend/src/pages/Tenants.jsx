import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { Modal } from '../components/Modal';
import { Users, UserPlus, Search, Phone, Mail, Home } from 'lucide-react';

export const Tenants = () => {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    emergencyContact: '',
    guardianName: '',
    idProofNumber: '',
  });

  useEffect(() => {
    fetchTenants();
  }, [search]);

  const fetchTenants = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/tenants?search=${search}`);
      if (res.success) {
        setTenants(res.data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      if (res.success) {
        setSuccess(`Tenant ${formData.name} registered successfully!`);
        setIsModalOpen(false);
        fetchTenants();
        setFormData({
          name: '',
          email: '',
          password: '',
          phone: '',
          emergencyContact: '',
          guardianName: '',
          idProofNumber: '',
        });
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="filter-bar">
        <div className="search-box">
          <Search size={16} color="#94a3b8" />
          <input
            type="text"
            placeholder="Search tenant name, email, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
          <UserPlus size={16} /> Register New Tenant
        </button>
      </div>

      {success && <div className="alert-banner alert-success" style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }}>{success}</div>}

      <div className="table-wrapper">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Tenant Name</th>
              <th>Contact Details</th>
              <th>Guardian / Emergency</th>
              <th>ID Proof #</th>
              <th>Assigned Room</th>
              <th>Rent Status</th>
            </tr>
          </thead>
          <tbody>
            {tenants.map((t) => (
              <tr key={t.id}>
                <td>
                  <div style={{ fontWeight: 700 }}>{t.name}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>ID #{t.id}</div>
                </td>
                <td>
                  <div style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={12} color="#818cf8" /> {t.email}
                  </div>
                  <div style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8' }}>
                    <Phone size={12} color="#34d399" /> {t.phone || 'N/A'}
                  </div>
                </td>
                <td>
                  <div style={{ fontSize: '13px' }}>{t.guardianName || 'N/A'}</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Emg: {t.emergencyContact || 'N/A'}</div>
                </td>
                <td>
                  <code style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}>
                    {t.idProofNumber || 'Not Uploaded'}
                  </code>
                </td>
                <td>
                  {t.currentRoom ? (
                    <span className="badge badge-info">
                      <Home size={12} /> Room {t.currentRoom.roomNumber}
                    </span>
                  ) : (
                    <span className="badge badge-warning">Unallocated</span>
                  )}
                </td>
                <td>
                  <span className={`badge badge-${t.latestPaymentStatus === 'PAID' ? 'success' : 'danger'}`}>
                    {t.latestPaymentStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal for Tenant Registration */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Student / Tenant Registration">
        {error && <div className="alert-banner alert-danger">{error}</div>}
        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              className="input-field"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Ananya Sharma"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                className="input-field"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="ananya@gmail.com"
                required
              />
            </div>
            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                className="input-field"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="text"
                className="input-field"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 9876543210"
              />
            </div>
            <div className="form-group">
              <label>Emergency Contact</label>
              <input
                type="text"
                className="input-field"
                value={formData.emergencyContact}
                onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                placeholder="+91 9876500000"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label>Guardian Name</label>
              <input
                type="text"
                className="input-field"
                value={formData.guardianName}
                onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
                placeholder="Parent/Guardian"
              />
            </div>
            <div className="form-group">
              <label>Aadhaar / ID Proof #</label>
              <input
                type="text"
                className="input-field"
                value={formData.idProofNumber}
                onChange={(e) => setFormData({ ...formData, idProofNumber: e.target.value })}
                placeholder="AADH-XXXX-XXXX"
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Register Student
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
