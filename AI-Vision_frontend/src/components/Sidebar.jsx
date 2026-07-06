import React from 'react';
import { LayoutDashboard, History, Settings, LogOut, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // Make sure this path is correct for your folder structure

const navItems = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'history', label: 'Analysis History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ activeTab, setActiveTab }) {
  // 1. Pull in the logout function and the router navigator
  const { logout } = useAuth();
  const navigate = useNavigate();

  // 2. Create the logout handler
  const handleLogout = () => {
    logout(); // Clears the localStorage and authentication state
    navigate('/admin/login'); // Redirects safely back to the login page
  };

  return (
    <div className="admin-sidebar">
      <div className="admin-sidebar-header">
        <div className="admin-brand-icon">
          <ShieldCheck className="text-white w-6 h-6" />
        </div>
        <h1 style={{ color: 'white', fontSize: '1.25rem', fontWeight: 800 }}>Mirrova</h1>
      </div>

      <nav style={{ flex: 1, padding: '16px', marginTop: '16px' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`admin-nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ padding: '16px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '12px', marginBottom: '16px' }}>
          <p style={{ fontSize: '10px', color: '#64748b', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>Admin Account</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(to bottom right, #3b82f6, #6366f1)' }} />
            <div>
              <p style={{ color: 'white', fontSize: '14px', fontWeight: '600' }}>Admin User</p>
              <p style={{ color: '#64748b', fontSize: '10px' }}>manager@corp.com</p>
            </div>
          </div>
        </div>

        {/* 3. Attach the handler to the onClick event */}
        <button
          onClick={handleLogout}
          style={{ width: '100%', background: 'none', border: 'none', color: '#f87171', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', padding: '8px' }}
        >
          <LogOut className="w-4 h-4" />
          <span style={{ fontSize: '14px', fontWeight: '500' }}>Logout</span>
        </button>
      </div>
    </div>
  );
}
