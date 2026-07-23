import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, User } from 'lucide-react';

export const Navbar = ({ title, activeTab, setActiveTab }) => {
  const { user, login } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const handleSwitchRole = async () => {
    try {
      if (isAdmin) {
        // Switch to Tenant demo
        await login('rahul@gmail.com', 'tenant123');
      } else {
        // Switch to Admin demo
        await login('admin@hostel.com', 'admin123');
      }
      setActiveTab('dashboard');
    } catch (err) {
      console.error('Role switch error:', err);
    }
  };

  return (
    <header className="topbar">
      <h1 className="page-title">{title}</h1>

      <div className="topbar-actions">
        <button
          onClick={handleSwitchRole}
          className="btn btn-secondary btn-sm"
          title="Quick switch between Admin and Tenant roles for demonstration"
        >
          <span>Switch to {isAdmin ? 'Tenant View' : 'Admin View'}</span>
        </button>

        <div className="user-badge">
          {isAdmin ? <ShieldCheck size={16} color="#818cf8" /> : <User size={16} color="#34d399" />}
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600 }}>{user?.name || 'User'}</div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>{user?.email}</div>
          </div>
          <span className={`role-pill ${isAdmin ? 'admin' : 'tenant'}`}>{user?.role}</span>
        </div>
      </div>
    </header>
  );
};
