import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../Components/AdminLayout/AdminLayout';
import api from '../../api/axios';
import { useToast } from '../../index';
import './AdminDashboard.css';
import { 
  BsCashStack, 
  BsCartCheck, 
  BsCalendarEvent, 
  BsBook, 
  BsExclamationOctagon 
} from 'react-icons/bs';

function AdminDashboard() {
  const [data, setData] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    fetchStats();
    fetchLowStock();
  }, []);

  const fetchLowStock = async () => {
    try {
      const res = await api.get('/orders/admin/low-stock');
      if (res.data.success) {
        setLowStock(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch low stock alerts');
    }
  };

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/dashboard');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      showToast('error', '', 'Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="admin-loading">Loading stats...</div>;
  if (!data) return null;

  const { stats, recentOrders, overdueRentalsList } = data;

  return (
    <AdminLayout>
      <div className="admin-dashboard-view">
        <header className="admin-view-header">
          <h1>Admin Dashboard</h1>
          <p>Overview of bookstore performance</p>
        </header>

        {/* Stats Row */}
        <div className="admin-stats-grid">
          <div className="stat-card">
            <div className="stat-icon revenue"><BsCashStack /></div>
            <div className="stat-info">
              <span className="stat-label">Total Revenue</span>
              <span className="stat-value">₹{stats.totalRevenue.toLocaleString()}</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orders"><BsCartCheck /></div>
            <div className="stat-info">
              <span className="stat-label">Total Orders</span>
              <span className="stat-value">{stats.totalOrders}</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon active-rentals"><BsCalendarEvent /></div>
            <div className="stat-info">
              <span className="stat-label">Active Rentals</span>
              <span className="stat-value">{stats.activeRentals}</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon books"><BsBook /></div>
            <div className="stat-info">
              <span className="stat-label">Total Books</span>
              <span className="stat-value">{stats.totalBooks}</span>
            </div>
          </div>
          <div className={`stat-card ${stats.overdueRentals > 0 ? 'overdue-alert' : ''}`}>
            <div className="stat-icon overdue"><BsExclamationOctagon /></div>
            <div className="stat-info">
              <span className="stat-label">Overdue Rentals</span>
              <span className="stat-value">{stats.overdueRentals}</span>
            </div>
          </div>
        </div>

        <div className="admin-dashboard-grid">
          {/* Recent Orders Table */}
          <section className="dashboard-section card">
            <div className="section-header">
              <h3>Recent Orders</h3>
              <button className="view-all-btn">View All</button>
            </div>
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Books</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(order => (
                    <tr key={order._id}>
                      <td className="id-cell">#{order.razorpayOrderId?.slice(-6) || order._id.slice(-6)}</td>
                      <td>
                        <div className="table-user-info">
                          <span>{order.userId?.name}</span>
                          <small>{order.userId?.email}</small>
                        </div>
                      </td>
                      <td>{order.items.length} items</td>
                      <td className="price-cell">₹{order.finalAmount}</td>
                      <td>
                        <span className={`status-pill ${order.status}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Overdue Rentals Table */}
          <section className="dashboard-section card">
            <div className="section-header">
              <h3>Critical Overdue Rentals</h3>
            </div>
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Book</th>
                    <th>Due Date</th>
                    <th>Days Late</th>
                  </tr>
                </thead>
                <tbody>
                  {overdueRentalsList.length === 0 ? (
                    <tr><td colSpan="4" className="no-data">No overdue rentals</td></tr>
                  ) : (
                    overdueRentalsList.map(rental => (
                      <tr key={rental._id} className="overdue-row">
                        <td>{rental.userId?.name}</td>
                        <td>{rental.bookId?.title}</td>
                        <td>{new Date(rental.rentalEndDate).toLocaleDateString()}</td>
                        <td className="late-days">
                          {Math.floor((new Date() - new Date(rental.rentalEndDate)) / (1000 * 60 * 60 * 24))} days
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Low Stock Alerts */}
          <section className="dashboard-section card alert-section">
            <div className="section-header">
              <h3><BsExclamationOctagon /> Low Stock Alerts</h3>
              <span className="alert-badge">{lowStock.length} critical</span>
            </div>
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Current Stock</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStock.length === 0 ? (
                    <tr><td colSpan="3" className="no-data">All items well stocked</td></tr>
                  ) : (
                    lowStock.map(book => (
                      <tr key={book._id} className="alert-row">
                        <td>
                          <div className="table-book-info">
                            <strong>{book.title}</strong>
                            <small>{book.author}</small>
                          </div>
                        </td>
                        <td>
                          <span className="stock-count critical">{book.stock} left</span>
                        </td>
                        <td>
                          <Link to="/admin/books" className="restock-link">Restock</Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}

export { AdminDashboard };
