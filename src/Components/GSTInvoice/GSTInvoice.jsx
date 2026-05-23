import React from 'react';
import './GSTInvoice.css';

const GSTInvoice = ({ order, user }) => {
  if (!order) return null;

  const subtotal = order.totalAmount;
  const gst = Math.round(order.finalAmount * 0.18); // 18% GST (Standard for India Digital/Services)
  const discount = order.coinsSpent;
  const grandTotal = order.finalAmount;

  return (
    <div className="invoice-container" id={`invoice-${order._id}`}>
      <div className="invoice-header">
        <div className="brand">
          <h1>LIBRIS</h1>
          <p>The Premium Book Hub</p>
        </div>
        <div className="invoice-details">
          <h2>TAX INVOICE</h2>
          <p><b>Invoice No:</b> LIB/2026/{order._id.substring(order._id.length - 6).toUpperCase()}</p>
          <p><b>Date:</b> {new Date(order.createdAt).toLocaleDateString()}</p>
          <p><b>GSTIN:</b> 27AAACL1234F1Z1 (Sample)</p>
        </div>
      </div>

      <hr />

      <div className="invoice-billing">
        <div className="billing-box">
          <h3>Billed To:</h3>
          <p><b>{user?.name}</b></p>
          <p>{order.shippingAddress.street}</p>
          <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
          <p>India</p>
        </div>
        <div className="shipping-box">
          <h3>Ships From:</h3>
          <p><b>Libris Fulfillment Center</b></p>
          <p>Warehouse Block 4, BKC</p>
          <p>Mumbai, Maharashtra - 400051</p>
        </div>
      </div>

      <table className="invoice-table">
        <thead>
          <tr>
            <th>Description</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item, idx) => (
            <tr key={idx}>
              <td>{item.title}</td>
              <td>{item.quantity}</td>
              <td>₹{item.price}</td>
              <td>₹{item.price * item.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="invoice-summary">
        <div className="summary-row">
          <span>Subtotal:</span>
          <span>₹{subtotal}</span>
        </div>
        {discount > 0 && (
          <div className="summary-row discount">
            <span>Libris Coins Applied:</span>
            <span>- ₹{discount}</span>
          </div>
        )}
        <div className="summary-row">
          <span>GST (18% Included):</span>
          <span>₹{gst}</span>
        </div>
        <div className="summary-row total">
          <span>Grand Total:</span>
          <span>₹{grandTotal}</span>
        </div>
      </div>

      <div className="invoice-footer">
        <p>Thank you for shopping with Libris!</p>
        <p>This is a computer-generated invoice and does not require a signature.</p>
        <button className="print-hidden-btn" onClick={() => window.print()}>Print / Save PDF</button>
      </div>
    </div>
  );
};

export default GSTInvoice;
