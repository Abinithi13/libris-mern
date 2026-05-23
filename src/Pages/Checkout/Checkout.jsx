import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart, useOrders, useToast, useUserLogin } from '../../index';
import { BsGeoAlt, BsCreditCard, BsCash, BsBagCheck, BsCheckCircleFill } from "react-icons/bs";
import api from '../../api/axios';
import './Checkout.css';

function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { createPaymentOrder, verifyPayment } = useOrders();
  const { isAuthenticated, user, refreshUser } = useUserLogin();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [useCoins, setUseCoins] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('online');
  const [address, setAddress] = useState({ street: '', city: '', state: '', pincode: '' });
  const [savedAddresses, setSavedAddresses] = useState([]);

  const hasEbook = cartItems.some(item => item.bookId?.isEbook || item.isEbook);

  useEffect(() => {
    if (isAuthenticated) fetchAddresses();
  }, [isAuthenticated]);

  useEffect(() => {
    if (hasEbook) setPaymentMethod('online');
  }, [hasEbook]);

  const fetchAddresses = async () => {
    try {
      const res = await api.get('/user/profile');
      if (res.data.success) {
        setSavedAddresses(res.data.data.addresses);
        const def = res.data.data.addresses.find(a => a.isDefault);
        if (def) setAddress({ street: def.street, city: def.city, state: def.state, pincode: def.pincode });
      }
    } catch (err) {}
  };

  const calculation = cartItems.reduce((acc, item) => {
    const itemPrice = item.price * item.quantity;
    acc.subtotal += itemPrice;
    if (item.isEbook || item.bookId?.isEbook) acc.gst += itemPrice * 0.05;
    else acc.hasPhysical = true;
    return acc;
  }, { subtotal: 0, gst: 0, hasPhysical: false });

  const deliveryCharge = (calculation.hasPhysical && calculation.subtotal < 500) ? 40 : 0;
  const totalWithGst = Math.round(calculation.subtotal + calculation.gst + deliveryCharge);
  const coinsDiscount = useCoins ? Math.min(user?.librisCoins || 0, totalWithGst) : 0;
  const finalPayable = totalWithGst - coinsDiscount;

  const handlePayment = async () => {
    if (!address.street || !address.pincode) {
        showToast('error', '', 'Please provide a valid shipping address');
        return;
    }

    // Check pincode serviceability
    try {
      const pinRes = await api.get(`/pincodes/check/${address.pincode}`);
      if (!pinRes.data.success) {
        showToast('error', '', 'Sorry, we do not deliver to this pincode yet.');
        return;
      }
    } catch (err) {
      console.error('Pincode check failed');
    }

    try {
      if (paymentMethod === 'cod') {
        const res = await api.post('/orders/place-cod-order', {
          shippingAddress: address,
          coinsToUse: useCoins ? (user?.librisCoins || 0) : 0
        });
        if (res.data.success) {
          showToast('success', '', 'Order placed with Cash on Delivery!');
          await refreshUser();
          await clearCart();
          navigate('/');
        }
        return;
      }

      const res = await createPaymentOrder(address, useCoins ? (user?.librisCoins || 0) : 0);
      if (!res.success) throw new Error(res.message);
      const orderData = res.data;

      if (orderData.key === 'rzp_test_your_key_id' || orderData.amount <= 0) {
        const verifyRes = await verifyPayment({
          razorpayOrderId: orderData.razorpayOrderId,
          razorpayPaymentId: orderData.amount <= 0 ? 'paid_with_coins' : 'pay_mock_' + Date.now(),
          razorpaySignature: orderData.amount <= 0 ? 'sig_coins' : 'sig_mock_' + Date.now(),
          shippingAddress: address,
          coinsUsed: orderData.coinsUsed
        });
        if (verifyRes.success) {
          showToast('success', '', 'Order confirmed!');
          await refreshUser();
          await clearCart();
          navigate('/');
        }
        return;
      }

      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Libris',
        description: 'Secure Checkout',
        order_id: orderData.razorpayOrderId,
        handler: async (response) => {
          const verifyRes = await verifyPayment({
            razorpayOrderId: orderData.razorpayOrderId,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            shippingAddress: address,
            coinsUsed: orderData.coinsUsed
          });
          if (verifyRes.data.success) {
            showToast('success', '', 'Order confirmed!');
            await refreshUser();
            await clearCart();
            navigate('/');
          }
        }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      showToast('error', '', err.message || 'Payment failed');
    }
  };

  return (
    <div className="checkout-page-wrapper">
      <div className="container">
        <nav className="breadcrumbs">
            <Link to="/cart">Cart</Link>
            <span>/</span>
            <span className="current">Checkout</span>
        </nav>

        <h1 className="page-title">Secure Checkout</h1>

        <div className="checkout-layout">
          <div className="checkout-steps">
            {/* Step 1: Address */}
            <section className="checkout-step-card">
              <div className="step-header">
                <span className="step-number">1</span>
                <h3>Shipping Address</h3>
              </div>
              
              <div className="step-body">
                {savedAddresses.length > 0 && (
                  <div className="address-selector">
                    <p>Select a saved address:</p>
                    <div className="address-pills-grid">
                      {savedAddresses.map((addr, idx) => (
                        <div 
                          key={idx} 
                          className={`address-pill ${address.street === addr.street ? 'selected' : ''}`}
                          onClick={() => setAddress(addr)}
                        >
                          {address.street === addr.street && <BsCheckCircleFill className="check-icon" />}
                          <span className="addr-label">{addr.label}</span>
                          <span className="addr-preview">{addr.city}, {addr.pincode}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="address-form-grid">
                  <div className="input-group full">
                    <label>Street Address</label>
                    <input name="street" value={address.street} onChange={(e) => setAddress({...address, street: e.target.value})} placeholder="House No, Building, Area" />
                  </div>
                  <div className="input-group">
                    <label>City</label>
                    <input name="city" value={address.city} onChange={(e) => setAddress({...address, city: e.target.value})} />
                  </div>
                  <div className="input-group">
                    <label>State</label>
                    <input name="state" value={address.state} onChange={(e) => setAddress({...address, state: e.target.value})} />
                  </div>
                  <div className="input-group">
                    <label>Pincode</label>
                    <div className="pincode-input-wrapper" style={{ display: 'flex', gap: '8px' }}>
                      <input 
                        name="pincode" 
                        value={address.pincode} 
                        onChange={(e) => setAddress({...address, pincode: e.target.value})} 
                        maxLength="6" 
                        style={{ flex: 1 }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Step 2: Payment */}
            <section className="checkout-step-card">
              <div className="step-header">
                <span className="step-number">2</span>
                <h3>Payment Method</h3>
              </div>
              <div className="step-body">
                <div className="payment-methods-grid">
                  <div 
                    className={`payment-card ${paymentMethod === 'online' ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod('online')}
                  >
                    <BsCreditCard className="pm-icon" />
                    <div className="pm-info">
                      <strong>Online Payment</strong>
                      <span>Cards, UPI, Netbanking</span>
                    </div>
                  </div>

                  <div 
                    className={`payment-card ${paymentMethod === 'cod' ? 'selected' : ''} ${hasEbook ? 'disabled' : ''}`}
                    onClick={() => !hasEbook && setPaymentMethod('cod')}
                  >
                    <BsCash className="pm-icon" />
                    <div className="pm-info">
                      <strong>Cash on Delivery</strong>
                      <span>{hasEbook ? 'Not available for eBooks' : 'Pay when you receive'}</span>
                    </div>
                  </div>
                </div>

                {user?.librisCoins > 0 && (
                  <div className="coins-usage-card">
                    <div className="coins-info">
                      <span className="coin-icon">🪙</span>
                      <div>
                        <strong>Libris Coins</strong>
                        <span>Available: {user.librisCoins} coins</span>
                      </div>
                    </div>
                    <button 
                      className={`apply-coins-btn ${useCoins ? 'applied' : ''}`}
                      onClick={() => setUseCoins(!useCoins)}
                    >
                      {useCoins ? 'Coins Applied' : 'Apply Coins'}
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right: Order Summary */}
          <aside className="checkout-summary-sidebar">
            <div className="summary-card">
              <h3>Order Details</h3>
              <div className="checkout-items-list">
                {cartItems.map(item => (
                  <div key={item.bookId?._id || item._id} className="checkout-item">
                    <div className="item-main">
                      <span>{item.title}</span>
                      <small>Qty: {item.quantity}</small>
                    </div>
                    <span className="item-price">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="summary-details">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>₹{calculation.subtotal}</span>
                </div>
                <div className="summary-row">
                  <span>GST (5% on eBooks)</span>
                  <span>₹{Math.round(calculation.gst)}</span>
                </div>
                {deliveryCharge > 0 && (
                  <div className="summary-row">
                    <span>Delivery Charges</span>
                    <span>₹{deliveryCharge}</span>
                  </div>
                )}
                {useCoins && (
                  <div className="summary-row discount">
                    <span>Coins Discount</span>
                    <span>- ₹{coinsDiscount}</span>
                  </div>
                )}
                <hr />
                <div className="summary-row total">
                  <span>Total Payable</span>
                  <span>₹{finalPayable}</span>
                </div>
              </div>

              <button className="confirm-order-btn" onClick={handlePayment}>
                <BsBagCheck /> {paymentMethod === 'cod' ? 'Place Order (COD)' : `Pay ₹${finalPayable}`}
              </button>
              <p className="secure-text">🔒 100% Secure Payments</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export { Checkout };

