import React, { useState, useEffect } from 'react';
import AdminLayout from '../../Components/AdminLayout/AdminLayout';
import api from '../../api/axios';
import { useToast } from '../../index';
import './AdminDashboard.css';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const { showToast } = useToast();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders/admin/all'); 
      if (res.data.success) {
        setOrders(res.data.data.orders); // Access the orders array within the data object
      }
    } catch (err) {
      showToast('error', '', 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      const res = await api.put(`/orders/admin/${id}/status`, { status });
      if (res.data.success) {
        showToast('success', '', 'Order status updated');
        fetchOrders();
      }
    } catch (err) {
      showToast('error', '', 'Failed to update order status');
    }
  };

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(o => o.status === filter);

  if (loading) return <AdminLayout><div className="admin-loading">Loading orders...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="admin-orders-view">
        <header className="admin-view-header">
          <h1>Orders Management</h1>
        </header>

        <div className="admin-filters-bar card">
          <div className="filter-group">
            <label>Filter by Status:</label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All Orders</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="dashboard-section card">
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Delivery Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(order => (
                  <tr key={order._id}>
                    <td className="id-cell">#{order.razorpayOrderId?.slice(-8) || order._id.slice(-6)}</td>
                    <td>
                      <div className="table-user-info">
                        <span>{order.userId?.name}</span>
                        <small>{order.userId?.email}</small>
                      </div>
                    </td>
                    <td>{order.items.length} books</td>
                    <td className="price-cell">₹{order.finalAmount}</td>
                    <td>
                      <span className={`payment-badge ${order.paymentStatus}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`status-pill ${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                        <span className={`delivery-status-badge ${order.deliveryStatus}`}>
                          {order.deliveryStatus || 'Pending'}
                        </span>
                        {order.deliveryStaffId && (
                          <small style={{ color: '#64748b', fontSize: '0.75rem' }}>
                            Assigned to: <strong>{order.deliveryStaffId.name}</strong>
                          </small>
                        )}
                      </div>
                    </td>
                    <td>
                      <select 
                        className="status-selector"
                        value={order.status}
                        onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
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

export { AdminOrders };
