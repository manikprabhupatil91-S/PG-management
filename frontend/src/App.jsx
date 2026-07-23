import React, { useState } from 'react';
import { useAuth, AuthProvider } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Rooms } from './pages/Rooms';
import { Tenants } from './pages/Tenants';
import { Allocations } from './pages/Allocations';
import { Payments } from './pages/Payments';
import { Visitors } from './pages/Visitors';
import { Complaints } from './pages/Complaints';

const MainLayout = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', color: '#94a3b8' }}>
        Loading StayEase Application...
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const getTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Hostel Dashboard & Statistics';
      case 'rooms':
        return 'Room Management & Occupancy';
      case 'tenants':
        return 'Student / Tenant Directory';
      case 'allocations':
        return 'Room Allocation & Check-in / Out Log';
      case 'payments':
        return 'Rent Payments & Alerts';
      case 'visitors':
        return 'Visitor Log Management';
      case 'complaints':
        return 'Hostel Maintenance & Complaints';
      default:
        return 'StayEase Management';
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'rooms':
        return <Rooms />;
      case 'tenants':
        return <Tenants />;
      case 'allocations':
        return <Allocations />;
      case 'payments':
        return <Payments />;
      case 'visitors':
        return <Visitors />;
      case 'complaints':
        return <Complaints />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="main-wrapper">
        <Navbar title={getTitle()} activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="page-container">{renderContent()}</main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}
