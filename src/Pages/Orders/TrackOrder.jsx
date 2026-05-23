import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import { useToast } from '../../index';
import { 
    BsBoxSeam, 
    BsCheckCircleFill, 
    BsTruck, 
    BsInboxesFill, 
    BsGeoAltFill, 
    BsArrowLeft,
    BsHourglassSplit
} from 'react-icons/bs';
import './TrackOrder.css';

function TrackOrder() {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const { showToast } = useToast();

    useEffect(() => {
        const fetchOrderDetails = async () => {
            try {
                setLoading(true);
                const res = await api.get(`/orders/${orderId}`);
                if (res.data.success) {
                    setOrder(res.data.data);
                }
            } catch (err) {
                showToast('error', '', 'Failed to fetch order tracking info');
            } finally {
                setLoading(false);
            }
        };
        fetchOrderDetails();
    }, [orderId, showToast]);

    if (loading) return <div className="track-loading">Locating your package...</div>;
    if (!order) return <div className="track-error">Order not found</div>;

    const statuses = ['confirmed', 'shipped', 'delivered'];
    const currentIdx = statuses.indexOf(order.status);

    const getStatusIcon = (status) => {
        switch (status) {
            case 'pending': return <BsHourglassSplit />;
            case 'confirmed': return <BsInboxesFill />;
            case 'shipped': return <BsTruck />;
            case 'delivered': return <BsCheckCircleFill />;
            default: return <BsBoxSeam />;
        }
    };

    return (
        <div className="track-order-wrapper">
            <div className="container">
                <nav className="breadcrumbs">
                    <Link to="/">Home</Link>
                    <span>/</span>
                    <Link to="/orders">My Orders</Link>
                    <span>/</span>
                    <span className="current">Track Order</span>
                </nav>

                <div className="track-header">
                    <div className="track-id-group">
                        <Link to="/orders" className="back-link"><BsArrowLeft /> Back</Link>
                        <h1>Track Order <span>#{order._id.slice(-8).toUpperCase()}</span></h1>
                    </div>
                    <div className="track-estimated">
                        <p>Status: <strong className={order.status}>{order.status.toUpperCase()}</strong></p>
                    </div>
                </div>

                <div className="track-content-grid">
                    <div className="track-main-card card">
                        {/* Progress Stepper */}
                        <div className="status-stepper">
                            {statuses.map((s, index) => (
                                <div key={s} className={`step ${index <= currentIdx ? 'completed' : ''} ${index === currentIdx ? 'active' : ''}`}>
                                    <div className="step-icon-wrapper">
                                        {getStatusIcon(s)}
                                    </div>
                                    <div className="step-label">
                                        <span>{s.charAt(0).toUpperCase() + s.slice(1)}</span>
                                        {index <= currentIdx && order.trackingHistory.find(h => h.status === s) && (
                                            <small>{new Date(order.trackingHistory.find(h => h.status === s).timestamp).toLocaleDateString()}</small>
                                        )}
                                    </div>
                                    {index < statuses.length - 1 && <div className="step-connector"></div>}
                                </div>
                            ))}
                        </div>

                        {/* Tracking History List */}
                        <div className="tracking-timeline">
                            <h3>Tracking History</h3>
                            {order.trackingHistory.length === 0 && order.deliveryHistory.length === 0 ? (
                                <p className="no-history">No detailed history available yet.</p>
                            ) : (
                                <div className="history-list">
                                    {[...order.trackingHistory, ...order.deliveryHistory]
                                        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                                        .map((event, idx) => (
                                        <div key={idx} className="history-item">
                                            <div className="history-point"></div>
                                            <div className="history-details">
                                                <div className="history-header">
                                                    <span className="history-status">{event.status.toUpperCase()}</span>
                                                    <span className="history-time">{new Date(event.timestamp).toLocaleString()}</span>
                                                </div>
                                                <p className="history-comment">{event.comment}</p>
                                                {event.location && <p className="history-location"><small><BsGeoAltFill /> {event.location}</small></p>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="track-side-info">
                        {order.deliveryOtp && order.status !== 'delivered' && (
                            <div className="info-card card otp-card" style={{ background: 'var(--grad-primary)', color: 'white', textAlign: 'center' }}>
                                <h3 style={{ color: 'white', marginBottom: '10px' }}>Delivery OTP</h3>
                                <p style={{ fontSize: '0.9rem', marginBottom: '15px', opacity: 0.9 }}>
                                    Share this PIN with your delivery executive to receive your package.
                                </p>
                                <div style={{ fontSize: '2.5rem', fontWeight: '800', letterSpacing: '8px' }}>
                                    {order.deliveryOtp}
                                </div>
                            </div>
                        )}

                        <div className="info-card card">
                            <h3><BsGeoAltFill /> Shipping Address</h3>
                            <p>{order.shippingAddress.street}</p>
                            <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
                            <p>{order.shippingAddress.pincode}</p>
                        </div>
                        <div className="info-card card">
                            <h3>Order Summary</h3>
                            <div className="summary-row">
                                <span>Items Total</span>
                                <span>₹{order.subtotal}</span>
                            </div>
                            <div className="summary-row">
                                <span>GST</span>
                                <span>₹{order.gst}</span>
                            </div>
                            {order.coinsSpent > 0 && (
                                <div className="summary-row coins">
                                    <span>Coins Used</span>
                                    <span>-₹{order.coinsSpent}</span>
                                </div>
                            )}
                            <div className="summary-row final">
                                <span>Final Amount</span>
                                <span>₹{order.finalAmount}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export { TrackOrder };
