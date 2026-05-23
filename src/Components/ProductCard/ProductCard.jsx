import React from 'react'
import { Link, useNavigate } from "react-router-dom"
import { BsHeart, BsHeartFill, BsEye, BsCartPlus } from "react-icons/bs"
import { FaStar, FaStarHalfAlt, FaRegStar, FaCalendarCheck } from "react-icons/fa"

import './ProductCard.css'
import { useToast, useWishlist, useUserLogin, useCart } from '../../index'

export default function ProductCard({ productdetails }) 
{
    const navigate = useNavigate()
    const { isAuthenticated } = useUserLogin()
    const { toggleWishlist, isInWishlist } = useWishlist()
    const { addToCart } = useCart()
    const { showToast } = useToast()
    
    const {
        _id, 
        title,
        bookName,
        author,
        originalPrice,
        price,
        discountPercent,
        coverImage,
        imgSrc,
        badgeText, 
        stock,
        rating
    } = productdetails

    const isWished = isInWishlist(_id);
    const displayTitle = title || bookName;
    const displayImgRaw = coverImage || imgSrc;
    // If the image is already a full URL, use it directly; otherwise assume it's stored in the public/images/books folder.
    const displayImg = displayImgRaw && displayImgRaw.startsWith('http')
        ? displayImgRaw
        : displayImgRaw
            ? `/images/books/${displayImgRaw}`
            : 'https://via.placeholder.com/300x400?text=No+Image';

    const handleWishlist = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if(!isAuthenticated) {
            showToast("warning","","Please login to wishlist books")
            navigate('/login')
            return;
        }
        await toggleWishlist(_id);
        showToast("success","", isWished ? "Removed from wishlist" : "Added to wishlist")
    }

    const handleAddToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if(!isAuthenticated) {
            showToast("warning","","Please login to add to cart")
            navigate('/login')
            return;
        }
        await addToCart(productdetails);
        showToast("success","","Book added to cart!")
    }

    const renderRating = (rate) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            if (i <= rate) stars.push(<FaStar key={i} className="star-filled" />);
            else if (i - 0.5 <= rate) stars.push(<FaStarHalfAlt key={i} className="star-filled" />);
            else stars.push(<FaRegStar key={i} className="star-empty" />);
        }
        return stars;
    }

    return (
        <div className="product-card-premium">
            <Link to={`/shop/${_id}`} className="card-image-wrapper">
                <img src={displayImg} alt={displayTitle} loading="lazy" />
                
                {badgeText && <span className="card-badge">{badgeText}</span>}
                {stock <= 0 && <div className="out-of-stock-overlay">Out of Stock</div>}
                
                <div className="card-actions-overlay">
                    <button 
                        className="action-btn quick-view" 
                        title="Quick View"
                        onClick={(e) => { e.preventDefault(); navigate(`/shop/${_id}`); }}
                    >
                        <BsEye />
                    </button>
                    <button 
                        className={`action-btn wishlist-btn ${isWished ? 'active' : ''}`}
                        onClick={handleWishlist}
                    >
                        {isWished ? <BsHeartFill /> : <BsHeart />}
                    </button>
                </div>
                
                <button 
                    className="add-to-cart-overlay-btn"
                    onClick={handleAddToCart}
                    disabled={stock <= 0}
                >
                    <BsCartPlus /> Add to Cart
                </button>
            </Link>

            <div className="card-details">
                <p className="card-author">{author}</p>
                <Link to={`/shop/${_id}`} className="card-title">{displayTitle}</Link>
                
                <div className="card-rating">
                    {renderRating(rating || 4.5)}
                    <span className="rating-count">(12)</span>
                </div>
                
                <div className="card-pricing">
                    <span className="current-price">₹{price}</span>
                    {originalPrice && originalPrice > price && (
                        <>
                            <span className="original-price">₹{originalPrice}</span>
                            <span className="discount-tag">{discountPercent}% OFF</span>
                        </>
                    )}
                </div>
                {productdetails.isAvailableForRent && (
                    <div className="card-rental-info">
                        <FaCalendarCheck /> Rent at ₹{productdetails.rentalPrice}/mo
                    </div>
                )}
            </div>

        </div>
    )
}

export { ProductCard };

