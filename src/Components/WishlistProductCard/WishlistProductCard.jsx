import React from 'react'
import { Link, useNavigate } from "react-router-dom"
import './WishlistProductCard.css'
import {
    useToast,
    useWishlist,
    useCart
} from '../../index'
import { useAuth as useUserLogin } from '../../Context/AuthContext';

export default function WishlistProductCard({ productdetails }) 
{
    const navigate = useNavigate()
    const { isAuthenticated } = useUserLogin()
    const { toggleWishlist, isInWishlist } = useWishlist()
    const { addToCart } = useCart()
    const { showToast } = useToast()
    const {
        _id, 
        bookName,
        title,
        author,
        originalPrice,
        price,
        discountedPrice,
        discountPercent,
        imgSrc, 
        coverImage,
        imgAlt,
        badgeText, 
        outOfStock,
        stock
    } = productdetails

    const isWished = isInWishlist(_id);
    const wishlistHeartIcon = isWished ? "fa-heart" : "fa-heart-o";
    const wishlistBtn = isWished ? "added-to-wishlist-btn" : "add-to-wishlist-btn";
    
    const displayTitle = bookName || title;
    const displayImg = imgSrc || coverImage;
    const displayPrice = price || discountedPrice;

    async function addOrRemoveItemToWishlist()
    {
        if(!isAuthenticated)
        {
            showToast("warning","","Kindly Login")
            navigate('/login')
            return;
        }
        await toggleWishlist(_id)
        if(isWished) {
            showToast("success","","Item successfully deleted from wishlist")
        } else {
            showToast("success","","Item successfully added to wishlist")
        }
    }

    async function addItemToCart(event)
    {
        event.preventDefault()
        event.stopPropagation()
        if(!isAuthenticated)
        {
            showToast("warning","","Kindly Login")
            navigate('/login')
            return;
        }
        await addToCart(_id, 1)
        showToast("success","","Item successfully added to cart")
    }
    
    return (
        <Link 
            to={`/shop/${_id}`}  
        >
            <div className="card-basic wishlist-card">
                <img src={displayImg} alt={imgAlt || displayTitle}/>
                <div className="card-item-details">
                    <div className="item-title">
                        <h4>{displayTitle}</h4>
                    </div>
                    <h5 className="item-author">- By  &nbsp;{author}</h5>
                    <p><b>Rs. {displayPrice}   &nbsp;&nbsp;</b>
                        {originalPrice && <><del>Rs. {originalPrice}</del> &nbsp;&nbsp;
                        <span className="discount-on-card">({discountPercent}% off)</span></>}
                    </p>
                    <div className="card-button">
                        <button 
                            onClick={(event)=>{
                                event.preventDefault();
                                event.stopPropagation();
                                addOrRemoveItemToWishlist()
                            }} 
                            className={`card-icon-btn ${wishlistBtn} outline-card-secondary-btn`}>
                                <i className={`fa fa-x ${wishlistHeartIcon}`} aria-hidden="true"></i>
                        </button>
                    </div>
                    {badgeText && (
                        <div className="badge-on-card">
                            {badgeText}
                        </div>
                    )}
                    {
                        (outOfStock || stock === 0) && (
                            <div className="card-text-overlay-container">
                                    <p>Out of Stock</p>
                            </div>
                        )
                    }
                </div>
                <button 
                        className="solid-primary-btn add-wishlist-item-to-cart-btn"
                        onClick={addItemToCart}
                >
                        Add to Cart
                </button>
            </div>
        </Link>
    )
}

export { WishlistProductCard };
