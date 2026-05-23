import "./ShoppingBill.css"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useCart, useToast, useOrders } from "../../index"

function ShoppingBill()
{
    const navigate = useNavigate()
    const { cartItems } = useCart()
    const { placeOrder } = useOrders()
    const { showToast } = useToast()
    let totalDiscount = 0, totalBill = 0, finalBill = 0;
    const [ couponName, setCouponName ] = useState("")

    cartItems.forEach(item=>{
        const product = item.book;
        let discountOnCurrentProduct = 0;
        if (product.originalPrice) {
            discountOnCurrentProduct = (product.originalPrice - product.price) * item.quantity;
        }
        totalDiscount = totalDiscount + discountOnCurrentProduct
        totalBill = totalBill + ( product.price * item.quantity )
    })

    if(couponName==="BOOKS200")
    {
        finalBill = totalBill - 200;
    }
    else
    {
        finalBill = totalBill;
    }

    async function handlePlaceOrder()
    {
        try {
            const orderItems = cartItems.map(item => ({
                book: item.book._id,
                quantity: item.quantity,
                price: item.book.price
            }));

            await placeOrder({
                items: orderItems,
                totalAmount: finalBill + (finalBill > 0 ? 50 : 0),
                shippingAddress: "Mock Address" // In a real app, get this from user
            });

            showToast("success","","Order placed successfully! 😎")
            navigate('/orders')
        } catch (error) {
            showToast("error","", "Failed to place order. Please try again.")
        }
    }

    return (
        <div className="cart-bill">
            <h2 className="bill-heading">Bill Details</h2>

            <hr></hr>
            {
                cartItems.map(item=>{
                    const product = item.book;
                    return (
                        <div key={product._id} className="cart-price-container">
                            <div className="cart-item-bookname">
                                <p>{product.bookName || product.title}</p>
                            </div>
                            <div className="cart-item-quantity">
                                <p>X {item.quantity}</p>
                            </div>
                            <div className="cart-item-total-price" id="price-sum">
                                <p>&#8377;{product.price * item.quantity}</p>
                            </div>
                        </div>
                    )
                })
            }
            
            <hr></hr>

            <div className="cart-discount-container">
                <div className="cart-item-total-discount">
                    <p>Discount</p>
                </div>
                <div className="cart-item-total-discount-amount" id="price-sum">
                    <p>&#8377; {totalDiscount}</p>
                </div>
            </div>

            <div className="cart-delivery-charges-container">
                <div className="cart-item-total-delivery-charges">
                    <p>Delivery Charges</p>
                </div>
                <div className="cart-item-total-delivery-charges-amount" id="price-sum">
                    <p id="delivery-charges">&#8377; {finalBill > 0 ? 50 : 0}</p>
                </div>
            </div>

            <hr></hr>

            <div className="cart-total-charges-container">
                <div className="cart-item-total-delivery-charges">
                    <p><b>Total Charges</b></p>
                </div>
                <div className="cart-item-total-delivery-charges-amount" id="price-sum">
                    <p id="total-charges"><b>&#8377; {finalBill > 0 ? finalBill + 50 : 0}</b></p>
                </div>
            </div>

            <hr></hr>

            <div className="apply-coupon-container">
                <p>Apply Coupon</p>
                <input
                    value={couponName}
                    onChange={(event)=>setCouponName(event.target.value)}
                    placeholder="Try BOOKS200"
                ></input>
            </div>

            <button 
                className="place-order-btn solid-secondary-btn"
                onClick={handlePlaceOrder}
                disabled={cartItems.length === 0}
            >
                Place Order
            </button>
        </div>
    )
}

export { ShoppingBill }
