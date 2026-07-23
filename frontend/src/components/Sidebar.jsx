import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Home,
  Users,
  KeyRound,
  CreditCard,
  UserCheck,
  MessageSquareWarning,
  LogOut,
} from 'lucide-react';

export const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'rooms', label: 'Room Management', icon: Home },
    ...(isAdmin
      ? [
          { id: 'tenants', label: 'Student Directory', icon: Users },
          { id: 'allocations', label: 'Check-in / Check-out', icon: KeyRound },
        ]
      : []),
    { id: 'payments', label: 'Rent Payments', icon: CreditCard },
    { id: 'visitors', label: 'Visitor Logs', icon: UserCheck },
    { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="brand-logo">S</div>
        <div>
          <div className="brand-title">StayEase</div>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>Hostel & PG Portal</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button onClick={logout} className="nav-item" style={{ color: '#ef4444' }}>
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
