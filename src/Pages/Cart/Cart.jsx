import React from 'react'
import { Link, useNavigate } from "react-router-dom"
import { useCart, HorizontalProductCard } from "../../index"
import { BsCartX, BsArrowLeft, BsBagCheck } from "react-icons/bs"
import api from "../../api/axios"
import "./Cart.css"

function Cart() {
    const { cartItems, cartTotal, cartCount } = useCart()
    const navigate = useNavigate()
    const [pricingRules, setPricingRules] = React.useState([])

    React.useEffect(() => {
        const fetchRules = async () => {
            try {
                const res = await api.get('/pricing');
                if (res.data.success) setPricingRules(res.data.data.filter(r => r.isActive));
            } catch (err) {}
        };
        fetchRules();
    }, []);

    const subtotal = cartTotal;
    const totalQuantity = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    
    // Calculate best bulk discount
    let bestDiscountPercent = 0;
    pricingRules.forEach(rule => {
        if (rule.type === 'bulk_quantity' && totalQuantity >= rule.threshold) {
            bestDiscountPercent = Math.max(bestDiscountPercent, rule.discount);
        }
        if (rule.type === 'bulk_amount' && subtotal >= rule.threshold) {
            bestDiscountPercent = Math.max(bestDiscountPercent, rule.discount);
        }
    });

    const bulkDiscount = Math.round(subtotal * (bestDiscountPercent / 100));
    const deliveryCharge = (subtotal - bulkDiscount) > 500 || subtotal === 0 ? 0 : 40;
    const total = subtotal - bulkDiscount + deliveryCharge;

    if (!cartItems || cartItems.length === 0) {
        return (
            <div className="container empty-cart-wrapper">
                <div className="empty-cart-content">
                    <BsCartX className="empty-cart-icon" />
                    <h2>Your cart is empty</h2>
                    <p>Looks like you haven't added anything to your cart yet.</p>
                    <Link to="/shop" className="start-shopping-btn">Start Shopping</Link>
                </div>
            </div>
        )
    }

    return (
        <div className="cart-page-wrapper">
            <div className="container">
                <nav className="breadcrumbs">
                    <Link to="/">Home</Link>
                    <span>/</span>
                    <span className="current">Shopping Cart</span>
                </nav>

                <h1 className="page-title">My Cart <span>({cartItems.length} items)</span></h1>

                <div className="cart-layout">
                    {/* Cart Items List */}
                    <div className="cart-items-section">
                        {cartItems.map(item => (
                            <HorizontalProductCard 
                                key={item.bookId?._id || item.bookId} 
                                productDetails={item.bookId || item} 
                                quantity={item.quantity} 
                            />
                        ))}
                        <Link to="/shop" className="continue-shopping-link">
                            <BsArrowLeft /> Continue Shopping
                        </Link>
                    </div>

                    {/* Order Summary Sidebar */}
                    <aside className="cart-summary-sidebar">
                        <div className="summary-card">
                            <h3>Order Summary</h3>
                            <div className="summary-details">
                                <div className="summary-row">
                                    <span>Subtotal</span>
                                    <span>₹{subtotal}</span>
                                </div>
                                {bulkDiscount > 0 && (
                                    <div className="summary-row discount">
                                        <span className="flex items-center text-emerald-600">
                                            Bulk Discount ({bestDiscountPercent}%)
                                        </span>
                                        <span className="text-emerald-600">- ₹{bulkDiscount}</span>
                                    </div>
                                )}
                                <div className="summary-row">
                                    <span>Delivery Charges</span>
                                    <span>{deliveryCharge === 0 ? <span className="free">FREE</span> : `₹${deliveryCharge}`}</span>
                                </div>
                                {bulkDiscount > 0 && (
                                    <div className="savings-badge">
                                        You are saving ₹{bulkDiscount} on this order!
                                    </div>
                                )}
                                <hr />
                                <div className="summary-row total">
                                    <span>Total Amount</span>
                                    <span>₹{total}</span>
                                </div>
                            </div>
                            
                            <button className="checkout-btn" onClick={() => navigate('/checkout')}>
                                <BsBagCheck /> Proceed to Checkout
                            </button>
                        </div>

                        <div className="coupon-card">
                            <h4>Apply Coupon</h4>
                            <div className="coupon-input">
                                <input type="text" placeholder="Enter coupon code" />
                                <button>Apply</button>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    )
}

export { Cart }
