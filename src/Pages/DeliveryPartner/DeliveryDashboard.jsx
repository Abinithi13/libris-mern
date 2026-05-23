import React, { useState, useEffect } from 'react';
import { useAuth } from '../../Context/AuthContext';
import deliveryApi from '../../api/deliveryAxios';
import { useToast } from '../../index';
import { FiPackage, FiMapPin, FiPhone, FiCheckCircle, FiClock, FiAlertCircle, FiLogOut, FiRefreshCw, FiUser, FiTruck } from 'react-icons/fi';

export const DeliveryDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [deliveredToday, setDeliveredToday] = useState(0);
  const [loading, setLoading] = useState(true);
  const [otpInputs, setOtpInputs] = useState({});
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await deliveryApi.get('/delivery/assigned-orders');
      if (res.data.success) {
        setOrders(res.data.data);
        setDeliveredToday(res.data.deliveredToday || 0);
      }
    } catch (err) {
      console.error('Fetch orders error:', err);
      const msg = err.response?.data?.message || 'Failed to fetch orders';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      const payload = {
        status: newStatus,
        comment: `Updated to ${newStatus} by delivery staff`
      };

      if (newStatus === 'Delivered') {
        if (!otpInputs[orderId]) {
          showToast('Please enter the customer OTP', 'warning');
          return;
        }
        payload.otp = otpInputs[orderId];
      }

      const res = await deliveryApi.post(`/delivery/update-status/${orderId}`, payload);
      if (res.data.success) {
        showToast(res.data.message || `Order updated to ${newStatus}`, 'success');
        setOtpInputs(prev => ({ ...prev, [orderId]: '' }));
        fetchOrders();
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update status';
      showToast(msg, 'error');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Picked Up': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Out for Delivery': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Delivered': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Failed Delivery': return 'bg-rose-100 text-rose-700 border-rose-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-primary-600 p-2 rounded-lg">
                <FiPackage className="text-white h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold text-slate-900">Libris Delivery</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-medium text-slate-900">{user?.name}</span>
                <span className="text-xs text-slate-500">Delivery Staff</span>
              </div>
              <button 
                onClick={logout}
                className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-all"
                title="Logout"
              >
                <FiLogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center space-x-4">
                <div className="bg-primary-50 p-3 rounded-2xl">
                    <FiClock className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                    <p className="text-sm text-slate-500 font-medium">Assigned Tasks</p>
                    <p className="text-2xl font-bold text-slate-900">{orders.length}</p>
                </div>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center space-x-4">
                <div className="bg-emerald-50 p-3 rounded-2xl">
                    <FiCheckCircle className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                    <p className="text-sm text-slate-500 font-medium">Today's Deliveries</p>
                    <p className="text-2xl font-bold text-slate-900">{deliveredToday}</p>
                </div>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center space-x-4">
                <button 
                  onClick={fetchOrders}
                  className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all font-semibold"
                >
                    <FiRefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                    <span>Refresh List</span>
                </button>
            </div>
        </div>

        {/* Orders List */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center">
                <span className="bg-slate-900 text-white text-xs px-2 py-1 rounded-md mr-3">{orders.length}</span>
                Pending Deliveries
            </h2>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
                <p className="text-slate-500">Loading your tasks...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
                <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiPackage className="h-10 w-10 text-slate-300" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">No orders assigned</h3>
                <p className="text-slate-500 mt-1">Check back later for new delivery tasks.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {orders.map((order) => (
                <div key={order._id} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Order ID</span>
                        <p className="text-sm font-mono font-medium text-slate-900">#{order._id.substring(order._id.length - 8)}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(order.deliveryStatus)}`}>
                        {order.deliveryStatus}
                      </span>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <div className="mt-1 bg-slate-50 p-2 rounded-lg">
                          <FiUser className="h-4 w-4 text-slate-600" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Customer</p>
                          <p className="text-sm font-semibold text-slate-900">{order.userId?.name}</p>
                          <p className="text-xs text-slate-500 flex items-center mt-0.5">
                            <FiPhone className="mr-1 h-3 w-3" /> {order.userId?.phone || order.shippingAddress?.phone}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3">
                        <div className="mt-1 bg-slate-50 p-2 rounded-lg">
                          <FiMapPin className="h-4 w-4 text-slate-600" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Delivery Address</p>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.state} - <span className="font-bold text-slate-900">{order.shippingAddress?.pincode}</span>
                          </p>
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-2xl p-4 mt-4">
                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">Items</p>
                        <div className="space-y-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span className="text-slate-600 truncate mr-2">{item.title}</span>
                              <span className="text-slate-900 font-medium">x{item.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 grid grid-cols-2 gap-3">
                      {order.deliveryStatus === 'Assigned' && (
                        <button 
                          onClick={() => updateStatus(order._id, 'Picked Up')}
                          className="col-span-2 py-3 px-4 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all font-semibold shadow-lg shadow-primary-100 flex items-center justify-center space-x-2"
                        >
                            <FiPackage className="h-4 w-4" />
                            <span>Mark as Picked Up</span>
                        </button>
                      )}
                      
                      {order.deliveryStatus === 'Picked Up' && (
                        <button 
                          onClick={() => updateStatus(order._id, 'Out for Delivery')}
                          className="col-span-2 py-3 px-4 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-all font-semibold shadow-lg shadow-amber-100 flex items-center justify-center space-x-2"
                        >
                            <FiTruck className="h-4 w-4" />
                            <span>Mark as Out for Delivery</span>
                        </button>
                      )}

                      {order.deliveryStatus === 'Out for Delivery' && (
                        <div className="col-span-2 space-y-3">
                          <input 
                            type="text" 
                            placeholder="Enter Customer OTP" 
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-center font-bold tracking-widest"
                            value={otpInputs[order._id] || ''}
                            onChange={(e) => setOtpInputs({...otpInputs, [order._id]: e.target.value})}
                          />
                          <div className="grid grid-cols-2 gap-3">
                            <button 
                              onClick={() => updateStatus(order._id, 'Delivered')}
                              className="py-3 px-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all font-semibold shadow-lg shadow-emerald-100 flex items-center justify-center space-x-2"
                            >
                                <FiCheckCircle className="h-4 w-4" />
                                <span>Verify & Deliver</span>
                            </button>
                            <button 
                              onClick={() => updateStatus(order._id, 'Failed Delivery')}
                              className="py-3 px-4 bg-white text-rose-600 border border-rose-200 rounded-xl hover:bg-rose-50 transition-all font-semibold flex items-center justify-center space-x-2"
                            >
                                <FiAlertCircle className="h-4 w-4" />
                                <span>Failed</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
