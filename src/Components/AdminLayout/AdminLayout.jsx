import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useUserLogin } from '../../index';
import './AdminLayout.css';
import { 
  BsSpeedometer2, 
  BsBook, 
  BsCart3, 
  BsCalendarCheck,
  BsList,
  BsX,
  BsTruck,
  BsTag
} from 'react-icons/bs';

function AdminLayout({ children }) {
  const { user } = useUserLogin();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const menuItems = [
    { path: '/admin', name: 'Dashboard', icon: <BsSpeedometer2 /> },
    { path: '/admin/books', name: 'Books', icon: <BsBook /> },
    { path: '/admin/orders', name: 'Orders', icon: <BsCart3 /> },
    { path: '/admin/rentals', name: 'Rentals', icon: <BsCalendarCheck /> },
    { path: '/admin/delivery', name: 'Delivery', icon: <BsTruck /> },
    { path: '/admin/pricing', name: 'Pricing', icon: <BsTag /> },
  ];

  return (
    <div className="admin-layout">
      {/* Mobile Toggle */}
      <button 
        className="sidebar-toggle" 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        {isSidebarOpen ? <BsX /> : <BsList />}
      </button>

      <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2>LIBRIS ADMIN</h2>
          <div className="admin-profile">
            <div className="admin-avatar">{user?.name?.charAt(0)}</div>
            <div className="admin-info">
              <span className="admin-name">{user?.name}</span>
              <span className="admin-role">Administrator</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path} 
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-text">{item.name}</span>
            </Link>
          ))}
        </nav>
        
        <div className="sidebar-footer">
            <Link to="/" className="back-to-shop">← Back to Shop</Link>
        </div>
      </aside>

      <main className={`admin-main-content ${isSidebarOpen ? '' : 'sidebar-closed'}`}>
        <div className="admin-container">
          {children}
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
