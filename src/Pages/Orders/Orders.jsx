import React, { useEffect, useState } from "react"
import { useOrders, useToast, useUserLogin } from "../../index"
import { Link } from "react-router-dom"
import { BsBoxSeam, BsArrowLeft, BsFileEarmarkPdf, BsChevronRight, BsClockHistory, BsTruck, BsBook } from "react-icons/bs"
import GSTInvoice from "../../Components/GSTInvoice/GSTInvoice";
import api from "../../api/axios";
import "./Orders.css"

function Orders() {
  const { userOrders, pagination, loading, fetchOrders } = useOrders()
  const { user } = useUserLogin()
  const { showToast } = useToast()
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  useEffect(() => {
    fetchOrders(1, 10)
  }, [fetchOrders])

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order? A refund will be initiated if applicable.")) return;
    
    try {
      const res = await api.post(`/orders/${orderId}/cancel`);
      if (res.data.success) {
        showToast("success", "", "Order cancelled successfully!");
        fetchOrders(pagination.page, 10);
      }
    } catch (err) {
      showToast("error", "", err.response?.data?.message || "Failed to cancel order");
    }
  }

  const getStatusClass = (status) => {
    return `status-pill ${status.toLowerCase()}`;
  }

  if (loading) return <div className="container"><h2>Loading your orders...</h2></div>

  if (selectedInvoice) {
    return (
        <div className="invoice-view-wrapper">
            <div className="container">
                <button className="back-btn" onClick={() => setSelectedInvoice(null)}>
                    <BsArrowLeft /> Back to Orders
                </button>
                <div className="invoice-container-card">
                    <GSTInvoice order={selectedInvoice} user={user} />
                </div>
            </div>
        </div>
    )
  }

  return (
    <div className="orders-page-wrapper">
      <div className="container">
        <nav className="breadcrumbs">
            <Link to="/">Home</Link>
            <span>/</span>
            <span className="current">My Orders</span>
        </nav>

        <div className="page-header-flex">
            <h1 className="page-title">My Orders <span>({pagination.totalOrders})</span></h1>
        </div>

        {userOrders.length === 0 ? (
          <div className="empty-orders-state">
            <BsBoxSeam className="empty-icon" />
            <h2>No orders found</h2>
            <p>You haven't placed any orders yet. Start shopping to see them here!</p>
            <Link to="/shop" className="browse-shop-btn">Browse Bookstore</Link>
          </div>
        ) : (
          <div className="orders-timeline">
            {userOrders.map((order) => (
              <div key={order._id} className="order-premium-card">
                <div className="order-card-header">
                  <div className="order-meta-left">
                    <div className="meta-item">
                      <span className="meta-label">Order Date</span>
                      <span className="meta-value">{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Order ID</span>
                      <span className="meta-value">#{order._id.slice(-8).toUpperCase()}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-label">Total Amount</span>
                      <span className="meta-value total">₹{order.finalAmount}</span>
                    </div>
                  </div>
                  <div className={getStatusClass(order.status)}>
                    {order.status}
                  </div>
                </div>

                <div className="order-card-body">
                  <div className="order-items-scroll">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="order-product-item">
                        <img src={item.coverImage} alt={item.title} />
                        <div className="product-info">
                          <h4>{item.title}</h4>
                          <p>Qty: {item.quantity} | ₹{item.price}</p>
                          {(item.isEbook || item.bookId?.isEbook) && (
                            <div className="digital-actions">
                              <span className="digital-tag">Digital Copy</span>
                              <Link to={`/reader/${item.bookId?._id || item.bookId}`} className="read-ebook-inline-btn">
                                <BsBook /> Read Now
                              </Link>
                            </div>
                          )}
                        </div>
                        <Link to={`/shop/${item.bookId?._id || item.bookId}`} className="view-product-link">
                          View Book <BsChevronRight />
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="order-card-footer">
                   <div className="payment-info">
                     <BsClockHistory />
                     <span>Payment Method: <strong>{order.paymentMethod.toUpperCase()}</strong></span>
                   </div>
                   <div className="order-actions-premium">
                     <Link to={`/orders/${order._id}/track`} className="track-btn">
                       <BsTruck /> Track Order
                     </Link>
                     <button className="invoice-download-btn" onClick={() => setSelectedInvoice(order)}>
                       <BsFileEarmarkPdf /> Get Invoice
                     </button>
                     {['pending', 'confirmed'].includes(order.status) && (
                       <button className="cancel-order-btn" onClick={() => handleCancelOrder(order._id)}>
                         Cancel Order
                       </button>
                     )}
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {pagination.totalPages > 1 && (
          <div className="modern-pagination">
            <button 
                onClick={() => fetchOrders(pagination.page - 1)} 
                disabled={pagination.page === 1}
                className="pag-btn"
            >
                Prev
            </button>
            <div className="pag-info">
                <span>Page</span>
                <strong>{pagination.page}</strong>
                <span>of</span>
                <strong>{pagination.totalPages}</strong>
            </div>
            <button 
                onClick={() => fetchOrders(pagination.page + 1)} 
                disabled={pagination.page === pagination.totalPages}
                className="pag-btn"
            >
                Next
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export { Orders }

