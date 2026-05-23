import "./HorizontalProductCard.css"
import { useToast, useCart, useWishlist } from "../../index"
import { BsTrash, BsHeart, BsHeartFill, BsPlus, BsDash } from "react-icons/bs"
import { Link } from "react-router-dom"

function HorizontalProductCard({ productDetails, quantity })
{
    const { showToast } = useToast()
    const { toggleWishlist, isInWishlist } = useWishlist()
    const { updateQuantity, removeFromCart } = useCart()
    
    const {
        _id, 
        title,
        bookName,
        author,
        originalPrice,
        price,
        coverImage,
        imgSrc,
        discountPercent,
        badgeText, 
        stock
    } = productDetails;
    
    const displayTitle = title || bookName;
    const displayImg = coverImage || imgSrc;

    const handleQuantity = async (newQty) => {
        if (newQty < 1) return;
        if (newQty > stock) {
            showToast("warning", "", "Only " + stock + " items in stock");
            return;
        }
        await updateQuantity(_id, newQty)
    }

    const removeProduct = async () => {
        await removeFromCart(_id)
        showToast("success", "", "Item removed from cart")
    }

    const moveToWishlist = async () => {
        await toggleWishlist(_id)
        showToast("success", "", isInWishlist(_id) ? "Moved to wishlist" : "Added to wishlist")
    }

    return (
        <div className="cart-card-premium">
            <Link to={`/shop/${_id}`} className="cart-card-img">
                <img src={displayImg} alt={displayTitle} />
                {badgeText && <span className="cart-card-badge">{badgeText}</span>}
            </Link>

            <div className="cart-card-info">
                <div className="cart-card-header">
                    <div className="title-author">
                        <Link to={`/shop/${_id}`} className="cart-card-title">{displayTitle}</Link>
                        <p className="cart-card-author">By {author}</p>
                    </div>
                    <button className="remove-icon-btn" onClick={removeProduct} title="Remove Item">
                        <BsTrash />
                    </button>
                </div>

                <div className="cart-card-pricing">
                    <span className="cart-current-price">₹{price}</span>
                    {originalPrice > price && (
                        <span className="cart-original-price">₹{originalPrice}</span>
                    )}
                </div>

                <div className="cart-card-footer">
                    <div className="quantity-controller-modern">
                        <button onClick={() => handleQuantity(quantity - 1)} disabled={quantity <= 1}>
                            <BsDash />
                        </button>
                        <span>{quantity}</span>
                        <button onClick={() => handleQuantity(quantity + 1)}>
                            <BsPlus />
                        </button>
                    </div>
                    <button className="wishlist-action-btn" onClick={moveToWishlist}>
                        {isInWishlist(_id) ? <BsHeartFill className="active" /> : <BsHeart />}
                        <span>{isInWishlist(_id) ? 'Saved' : 'Save for later'}</span>
                    </button>
                </div>
            </div>
        </div>
    )
}

export { HorizontalProductCard }

