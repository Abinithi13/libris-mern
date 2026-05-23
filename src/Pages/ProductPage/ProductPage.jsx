import { useEffect, useState } from "react";
import "./ProductPage.css"
import { useNavigate, useParams, Link } from "react-router-dom";
import { useToast, useWishlist, useCart, useUserLogin, useOrders, ProductCard } from "../../index"
import Skeleton from "../../Components/Skeleton/Skeleton";
import { BsHeart, BsHeartFill, BsShare, BsCartPlus, BsLightningFill, BsInfoCircle, BsBook } from "react-icons/bs";
import { FaStar, FaStarHalfAlt, FaRegStar, FaCalendarCheck } from "react-icons/fa";

import api from '../../api/axios'
import { RentalModal } from "../../Components/RentalModal/RentalModal";

function ProductPage()
{
    const navigate = useNavigate()
    const { id } = useParams()
    
    const { isAuthenticated } = useUserLogin()
    const { toggleWishlist, isInWishlist } = useWishlist()
    const { addToCart } = useCart()
    const { showToast } = useToast()

    const [book, setBook] = useState(null)
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('description')
    const [hasAccess, setHasAccess] = useState(false)
    const [isReaderOpen, setIsReaderOpen] = useState(false)
    const [recommendations, setRecommendations] = useState([])
    const [isRentalModalOpen, setIsRentalModalOpen] = useState(false)

    useEffect(()=>{
        const fetchBook = async () => {
            try {
                setLoading(true);
                const res = await api.get(`/books/${id}`);
                if (res.data?.success) {
                    setBook(res.data.data.book);
                    if (isAuthenticated) {
                        try {
                            const accessRes = await api.get(`/books/${id}/access`);
                            if (accessRes.data?.success) setHasAccess(accessRes.data.data.hasAccess);
                        } catch (e) {}
                    }
                    try {
                        const recRes = await api.get(`/books/${id}/recommendations`);
                        if (recRes.data?.success) setRecommendations(recRes.data.data.books);
                    } catch (e) {}
                }
            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false);
            }
        };
        fetchBook();
        window.scrollTo(0, 0);
    },[id, isAuthenticated])

    const handleWishlist = async () => {
        if(!isAuthenticated) {
            showToast("warning","","Kindly Login")
            navigate('/login')
            return
        }
        await toggleWishlist(book._id)
        showToast("success","", isInWishlist(book._id) ? "Removed from wishlist" : "Added to wishlist")
    }

    const handleAddToCart = async () => {
        if(!isAuthenticated) {
            showToast("warning","","Kindly Login")
            navigate('/login')
            return
        }
        await addToCart(book);
        showToast("success","","Item successfully added to cart")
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

    if (loading) {
        return (
            <div className="container product-page-skeleton">
                <div className="skeleton-grid">
                    <Skeleton height="500px" />
                    <div className="skeleton-details">
                        <Skeleton height="40px" width="80%" />
                        <Skeleton height="20px" width="40%" />
                        <Skeleton height="60px" width="100%" />
                        <Skeleton height="100px" width="100%" />
                    </div>
                </div>
            </div>
        )
    }

    if (!book) return <div className="container"><h2>Book not found</h2></div>

    return (
        <div className="product-page-wrapper">
            <div className="container">
                {/* Breadcrumbs */}
                <nav className="breadcrumbs">
                    <Link to="/">Home</Link>
                    <span>/</span>
                    <Link to="/shop">Shop</Link>
                    <span>/</span>
                    <span className="current">{book.title}</span>
                </nav>

                <div className="product-detail-grid">
                    {/* Left: Image */}
                    <div className="product-image-section">
                        <div className="main-image-card">
                            <img src={book.coverImage || book.imgSrc} alt={book.title} />
                            {book.badgeText && <span className="detail-badge">{book.badgeText}</span>}
                        </div>
                    </div>

                    {/* Right: Info */}
                    <div className="product-info-section">
                        <div className="info-header">
                            <p className="detail-author">By {book.author}</p>
                            <h1 className="detail-title">{book.title}</h1>
                            <div className="detail-rating">
                                {renderRating(book.rating || 4.5)}
                                <span className="rating-text">(12 Reviews)</span>
                            </div>
                        </div>

                        <div className="detail-pricing">
                            <span className="detail-current-price">₹{book.price}</span>
                            {book.originalPrice > book.price && (
                                <>
                                    <span className="detail-original-price">₹{book.originalPrice}</span>
                                    <span className="detail-discount">{book.discountPercent}% OFF</span>
                                </>
                            )}
                        </div>

                        <div className="detail-stock-status">
                            <span className={`status-dot ${book.stock > 0 ? 'in-stock' : 'out-of-stock'}`}></span>
                            {book.stock > 0 ? `In Stock (${book.stock} available)` : 'Out of Stock'}
                        </div>

                        <div className="detail-description-section">
                            <h3>Description</h3>
                            <p className="description-text">{book.description}</p>
                        </div>

                        <div className="detail-actions">
                            <div className="primary-actions">
                                 {book.isEbook && hasAccess ? (
                                    <button className="read-now-btn-premium" onClick={() => navigate(`/reader/${book._id}`)}>
                                        <BsBook /> Read eBook Now
                                    </button>
                                 ) : (
                                    <>
                                        <button className="add-to-cart-btn" onClick={handleAddToCart} disabled={book.stock <= 0}>
                                            <BsCartPlus /> Add to Cart
                                        </button>
                                        <button className="buy-now-btn" onClick={() => { handleAddToCart(); navigate('/cart'); }} disabled={book.stock <= 0}>
                                            <BsLightningFill /> Buy Now
                                        </button>
                                    </>
                                 )}
                                 {book.isAvailableForRent && !hasAccess && (
                                     <button className="rent-now-btn" onClick={() => setIsRentalModalOpen(true)}>
                                         <FaCalendarCheck /> Rent Now (from ₹{book.rentalPrice}/day)
                                     </button>
                                 )}
                            </div>
                            <div className="secondary-actions">

                                <button className={`wishlist-action-btn ${isInWishlist(book._id) ? 'active' : ''}`} onClick={handleWishlist}>
                                    {isInWishlist(book._id) ? <BsHeartFill /> : <BsHeart />}
                                    {isInWishlist(book._id) ? 'Saved' : 'Add to Wishlist'}
                                </button>
                                <button className="share-btn"><BsShare /> Share</button>
                            </div>
                        </div>

                        <div className="detail-tabs">
                            <div className="tabs-header">
                                <button className="active">Book Details</button>
                            </div>
                            <div className="tabs-content">
                                <ul className="details-list">
                                    <li><span>Genre:</span> {book.genre}</li>
                                    <li><span>Format:</span> {book.isEbook ? 'eBook (PDF/EPUB)' : 'Paperback'}</li>
                                    <li><span>Pages:</span> {book.pages || 320}</li>
                                    <li><span>Language:</span> {book.language || 'English'}</li>
                                    <li><span>Publisher:</span> Libris Publishing</li>
                                </ul>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Recommendations */}
                {recommendations.length > 0 && (
                    <section className="related-products">
                        <div className="section-header">
                            <h2 className="section-title">You Might Also <span>Like</span></h2>
                        </div>
                        <div className="product-grid">
                            {recommendations.slice(0, 4).map(rec => (
                                <ProductCard key={rec._id} productdetails={rec} />
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {isRentalModalOpen && (
                <RentalModal 
                    book={book} 
                    onClose={() => setIsRentalModalOpen(false)} 
                    onRented={() => setHasAccess(true)} 
                />
            )}
        </div>
    )
}

export { ProductPage }

