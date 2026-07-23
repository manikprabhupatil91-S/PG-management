import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  Home,
  Users,
  AlertTriangle,
  CreditCard,
  UserCheck,
  MessageSquareWarning,
  TrendingUp,
} from 'lucide-react';

export const Dashboard = ({ setActiveTab }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/dashboard/stats');
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ color: '#94a3b8' }}>Loading dashboard statistics...</div>;
  }

  if (error) {
    return <div className="alert-banner alert-danger">{error}</div>;
  }

  return (
    <div>
      {/* Alert Banner for Admin Pending Rent */}
      {isAdmin && stats?.pendingRentCount > 0 && (
        <div className="alert-banner alert-danger">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertTriangle size={20} />
            <div>
              <strong>Pending Rent Alert:</strong> {stats.pendingRentCount} tenant(s) have pending/overdue rent totaling ₹{stats.pendingRentAmount.toLocaleString()}.
            </div>
          </div>
          <button onClick={() => setActiveTab('payments')} className="btn btn-danger btn-sm">
            View Details
          </button>
        </div>
      )}

      {/* Admin Stats Grid */}
      {isAdmin ? (
        <>
          <div className="stats-grid">
            <div className="card stat-card">
              <div>
                <div className="stat-label">Total Rooms</div>
                <div className="stat-val">{stats.totalRooms}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                  {stats.availableRoomsCount} Available | {stats.fullRoomsCount} Full
                </div>
              </div>
              <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
                <Home size={24} />
              </div>
            </div>

            <div className="card stat-card">
              <div>
                <div className="stat-label">Occupancy Rate</div>
                <div className="stat-val" style={{ color: '#10b981' }}>{stats.occupancyRate}%</div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                  {stats.occupiedBeds} / {stats.totalCapacity} Beds Occupied
                </div>
              </div>
              <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
                <TrendingUp size={24} />
              </div>
            </div>

            <div className="card stat-card">
              <div>
                <div className="stat-label">Pending Rent</div>
                <div className="stat-val" style={{ color: '#ef4444' }}>₹{stats.pendingRentAmount.toLocaleString()}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                  {stats.pendingRentCount} Pending ({stats.overdueRentCount} Overdue)
                </div>
              </div>
              <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171' }}>
                <CreditCard size={24} />
              </div>
            </div>

            <div className="card stat-card">
              <div>
                <div className="stat-label">Open Complaints</div>
                <div className="stat-val" style={{ color: '#f59e0b' }}>{stats.openComplaintsCount}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                  {stats.activeVisitorsCount} Visitors currently inside
                </div>
              </div>
              <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
                <MessageSquareWarning size={24} />
              </div>
            </div>
          </div>

          {/* Quick Actions & Recent Payments */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
            <div className="card">
              <h3 style={{ marginBottom: '16px', fontSize: '16px' }}>Recent Rent Transactions</h3>
              <div className="table-wrapper">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Tenant</th>
                      <th>Month</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentPayments?.map((pay) => (
                      <tr key={pay.id}>
                        <td>{pay.user?.name}</td>
                        <td>{pay.monthYear}</td>
                        <td>₹{pay.amount}</td>
                        <td>
                          <span className={`badge badge-${pay.status === 'PAID' ? 'success' : 'danger'}`}>
                            {pay.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card">
              <h3 style={{ marginBottom: '16px', fontSize: '16px' }}>Quick Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <button onClick={() => setActiveTab('tenants')} className="btn btn-primary" style={{ justifyContent: 'center' }}>
                  <Users size={16} /> Add New Student
                </button>
                <button onClick={() => setActiveTab('allocations')} className="btn btn-secondary" style={{ justifyContent: 'center' }}>
                  <Home size={16} /> Allocate Room / Check-in
                </button>
                <button onClick={() => setActiveTab('visitors')} className="btn btn-secondary" style={{ justifyContent: 'center' }}>
                  <UserCheck size={16} /> Log Visitor Entry
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Tenant Dashboard */
        <div className="stats-grid">
          <div className="card stat-card">
            <div>
              <div className="stat-label">Assigned Room</div>
              <div className="stat-val">{stats.currentRoom ? `Room ${stats.currentRoom.roomNumber}` : 'Not Allocated'}</div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                {stats.currentRoom?.sharingType || 'Contact Admin'}
              </div>
            </div>
            <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
              <Home size={24} />
            </div>
          </div>

          <div className="card stat-card">
            <div>
              <div className="stat-label">Pending Rent Dues</div>
              <div className="stat-val" style={{ color: stats.pendingRentAmount > 0 ? '#ef4444' : '#10b981' }}>
                ₹{stats.pendingRentAmount.toLocaleString()}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                {stats.pendingRentCount} Invoice(s) Pending
              </div>
            </div>
            <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171' }}>
              <CreditCard size={24} />
            </div>
          </div>

          <div className="card stat-card">
            <div>
              <div className="stat-label">My Open Complaints</div>
              <div className="stat-val">{stats.openComplaintsCount}</div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>In Progress</div>
            </div>
            <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
              <MessageSquareWarning size={24} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
