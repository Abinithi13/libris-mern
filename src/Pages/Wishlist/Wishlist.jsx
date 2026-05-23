import React from "react"
import { Link } from "react-router-dom"
import { useWishlist, useCart, useToast } from "../../index"
import { BsHeart, BsCartPlus, BsTrash, BsArrowRight } from "react-icons/bs"
import "./Wishlist.css"

function Wishlist() {
  const { wishlistItems, toggleWishlist } = useWishlist()
  const { addToCart } = useCart()
  const { showToast } = useToast()

  const handleAddToCart = async (item) => {
    try {
      await addToCart(item.bookId?._id || item.bookId, 1);
      showToast('success', '', 'Added to cart!');
    } catch (err) {
      showToast('error', '', 'Failed to add to cart');
    }
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="container empty-wishlist-wrapper">
        <div className="empty-wishlist-content">
          <BsHeart className="empty-icon" />
          <h2>Your wishlist is empty</h2>
          <p>You haven't saved any books yet. Browse our collection and save your favorites!</p>
          <Link to="/shop" className="browse-btn">Explore Books <BsArrowRight /></Link>
        </div>
      </div>
    )
  }


  return (
    <div className="wishlist-page-wrapper">
      <div className="container">
        <nav className="breadcrumbs">
            <Link to="/">Home</Link>
            <span>/</span>
            <span className="current">My Wishlist</span>
        </nav>

        <h1 className="page-title">My Wishlist <span>({wishlistItems.length} items)</span></h1>

        <div className="wishlist-grid-premium">
          {wishlistItems.map((item) => (
            <div key={item.bookId?._id || item.bookId} className="wishlist-card-premium">
              <div className="wishlist-img-box">
                <img src={item.coverImage} alt={item.title} />
                <button 
                  className="remove-wishlist-btn" 
                  onClick={() => toggleWishlist(item.bookId?._id || item.bookId)}
                  title="Remove from wishlist"
                >
                  <BsTrash />
                </button>
              </div>
              <div className="wishlist-info">
                <Link to={`/shop/${item.bookId?._id || item.bookId}`} className="wishlist-item-title">{item.title}</Link>
                <div className="wishlist-pricing">
                    <span className="current-price">₹{item.price}</span>
                    {item.originalPrice > item.price && (
                        <span className="original-price">₹{item.originalPrice}</span>
                    )}
                </div>
                <button 
                  className="wishlist-move-to-cart-btn"
                  onClick={() => handleAddToCart(item)}
                >
                  <BsCartPlus /> Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export { Wishlist }

