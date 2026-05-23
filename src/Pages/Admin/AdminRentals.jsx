import React, { useState, useEffect } from 'react';
import AdminLayout from '../../Components/AdminLayout/AdminLayout';
import api from '../../api/axios';
import { useToast } from '../../index';
import './AdminDashboard.css';

function AdminRentals() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const { showToast } = useToast();

  useEffect(() => {
    fetchRentals();
  }, []);

  const fetchRentals = async () => {
    try {
      setLoading(true);
      const res = await api.get('/rentals/admin/all'); 
      if (res.data.success) {
        setRentals(res.data.data);
      }
    } catch (err) {
      showToast('error', '', 'Failed to fetch rentals');
    } finally {
      setLoading(false);
    }
  };

  const markReturned = async (id) => {
    try {
      const res = await api.post(`/rentals/${id}/return`);
      if (res.data.success) {
        showToast('success', '', 'Book marked as returned');
        fetchRentals();
      }
    } catch (err) {
      showToast('error', '', 'Failed to mark return');
    }
  };

  const filteredRentals = activeTab === 'all' 
    ? rentals 
    : rentals.filter(r => r.status === activeTab);

  const stats = {
    all: rentals.length,
    active: rentals.filter(r => r.status === 'active').length,
    overdue: rentals.filter(r => r.status === 'overdue').length,
    returned: rentals.filter(r => r.status === 'returned').length,
  };

  if (loading) return <AdminLayout><div className="admin-loading">Loading rentals...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="admin-rentals-view">
        <header className="admin-view-header">
          <h1>Rentals Management</h1>
        </header>

        <div className="admin-tabs card">
          {['all', 'active', 'overdue', 'returned'].map(tab => (
            <button 
              key={tab} 
              className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)} ({stats[tab]})
            </button>
          ))}
        </div>

        <div className="dashboard-section card">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Book</th>
                  <th>Dates</th>
                  <th>Status</th>
                  <th>Fine</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRentals.map(rental => (
                  <tr key={rental._id} className={rental.status === 'overdue' ? 'overdue-highight' : ''}>
                    <td>
                      <div className="table-user-info">
                        <span>{rental.userId?.name}</span>
                        <small>{rental.userId?.email}</small>
                      </div>
                    </td>
                    <td>{rental.bookId?.title}</td>
                    <td>
                      <div className="date-cell">
                        <small>From: {new Date(rental.rentalStartDate).toLocaleDateString()}</small>
                        <small className={rental.status === 'overdue' ? 'overdue-text' : ''}>
                          Due: {new Date(rental.rentalEndDate).toLocaleDateString()}
                        </small>
                      </div>
                    </td>
                    <td>
                      <span className={`status-pill ${rental.status}`}>
                        {rental.status}
                      </span>
                    </td>
                    <td className="price-cell">₹{rental.fineAccrued || 0}</td>
                    <td>
                      {(rental.status === 'active' || rental.status === 'overdue') && (
                        <button 
                          className="solid-success-btn mini-btn" 
                          onClick={() => markReturned(rental._id)}
                        >
                          Mark Returned
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export { AdminRentals };
