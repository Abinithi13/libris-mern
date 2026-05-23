import React, { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import {
    GenreCard,
    ProductCard,
    useLanguage,
    useGenre,
    useProductAvailable
} from "../../index"
import Skeleton from "../../Components/Skeleton/Skeleton"
import "./Home.css"
import api from "../../api/axios"

function Home() {
    const { genreList } = useGenre()
    const { dispatchProductFilterOptions } = useProductAvailable()
    const navigate = useNavigate()
    const { t } = useLanguage()

    const [bestsellers, setBestsellers] = useState([])
    const [newArrivals, setNewArrivals] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeSlide, setActiveSlide] = useState(0)
    const [recentlyViewed, setRecentlyViewed] = useState([])

    const banners = [
        {
            id: 1,
            title: "Escape into <span>Stories</span>",
            subtitle: "Discover your next favorite book with our curated collection of bestsellers and hidden gems.",
            image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=1600",
            cta: "Explore Library",
            link: "/shop"
        },
        {
            id: 2,
            title: "Unlock <span>Knowledge</span>",
            subtitle: "Fuel your personal and professional growth with our premium selection of academic and self-help titles.",
            image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=1600",
            cta: "Browse Genre",
            link: "/shop"
        }
    ]

    useEffect(() => {
        const fetchHomeData = async () => {
            try {
                setLoading(true)
                const [bestRes, newRes] = await Promise.all([
                    api.get('/books?limit=8&sort=rating'),
                    api.get('/books?limit=8&sort=newest')
                ])
                if (bestRes.data.success) setBestsellers(bestRes.data.data.books)
                if (newRes.data.success) setNewArrivals(newRes.data.data.books)

                const recently = JSON.parse(localStorage.getItem('recentlyViewed') || '[]')
                setRecentlyViewed(recently)
            } catch (err) {
                console.error("Home data fetch failed", err)
            } finally {
                setLoading(false)
            }
        }
        fetchHomeData()
    }, [])

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveSlide(prev => (prev + 1) % banners.length)
        }, 7000)
        return () => clearInterval(timer)
    }, [])

    const LoadingGrid = () => (
        <div className="product-grid">
            {[1, 2, 3, 4].map(i => (
                <div key={i} className="skeleton-card-container">
                    <Skeleton height="320px" variant="rect" />
                    <Skeleton height="24px" width="80%" />
                    <Skeleton height="20px" width="60%" />
                </div>
            ))}
        </div>
    )

    const handleExploreAll = () => {
        dispatchProductFilterOptions({ type: "RESET_DEFAULT_FILTERS" })
        navigate('/shop')
    }

    return (
        <div className="home-page-wrapper animate-slide-up">
            {/* Hero Carousel */}
            <section className="hero-carousel">
                {banners.map((banner, index) => (
                    <div
                        key={banner.id}
                        className={`hero-slide ${index === activeSlide ? 'active' : ''}`}
                        style={{ backgroundImage: `url(${banner.image})` }}
                    >
                        <div className="hero-overlay"></div>
                        <div className="container hero-content">
                            <h1 className="hero-title" dangerouslySetInnerHTML={{ __html: banner.title }}></h1>
                            <p className="hero-subtitle">{banner.subtitle}</p>
                            <Link to={banner.link} className="hero-cta-btn">{banner.cta}</Link>
                        </div>
                    </div>
                ))}
                <div className="carousel-indicators">
                    {banners.map((_, i) => (
                        <button
                            key={i}
                            className={`indicator ${i === activeSlide ? 'active' : ''}`}
                            onClick={() => setActiveSlide(i)}
                        ></button>
                    ))}
                </div>
            </section>

            {/* Shop by Category */}
            <section className="home-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Explore <span>Categories</span></h2>
                        <button onClick={handleExploreAll} className="see-all">View All Categories</button>
                    </div>
                    <div className="category-scroll-container">
                        {['Fiction', 'Thriller', 'Tech', 'Philosophy', 'Romance', 'Manga', 'Self-Help'].map((gen) => (
                            <Link
                                to={`/shop`}
                                key={gen}
                                className="category-card-wrapper"
                                onClick={() => {
                                    dispatchProductFilterOptions({ type: "RESET_DEFAULT_FILTERS" });
                                    // Custom dispatch for specific genre if needed
                                }}
                            >
                                <GenreCard genretype={gen} />
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Bestsellers Section */}
            <section className="home-section light-bg">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Most <span>Popular</span></h2>
                        <Link to="/shop" className="see-all">See All Bestsellers</Link>
                    </div>
                    {loading ? <LoadingGrid /> : (
                        <div className="product-grid">
                            {bestsellers.map(book => (
                                <ProductCard key={book._id} productdetails={book} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Offers Banner */}
            <section className="container">
                <div className="offers-banner">
                    <div className="offers-content">
                        <h3>Exclusive Deal</h3>
                        <h2>Level Up Your <span>Collection</span></h2>
                        <p>Enjoy massive discounts on international bestsellers and new arrivals this season.</p>
                        <Link to="/shop" className="btn-modern btn-primary">Grab the Deal</Link>
                    </div>
                    <div className="offers-image">
                        <img src="https://images.unsplash.com/photo-1543004218-ee141104e1c2?auto=format&fit=crop&q=80&w=600" alt="Special Offers" />
                    </div>
                </div>
            </section>

            {/* New Arrivals Section */}
            <section className="home-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">New <span>Arrivals</span></h2>
                        <Link to="/shop" className="see-all">Explore New Books</Link>
                    </div>
                    {loading ? <LoadingGrid /> : (
                        <div className="product-grid">
                            {newArrivals.map(book => (
                                <ProductCard key={book._id} productdetails={book} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Recently Viewed */}
            {recentlyViewed.length > 0 && (
                <section className="home-section light-bg">
                    <div className="container">
                        <div className="section-header">
                            <h2 className="section-title">Your <span>Recent</span> Finds</h2>
                        </div>
                        <div className="product-grid">
                            {recentlyViewed.slice(0, 4).map(book => (
                                <ProductCard key={book._id} productdetails={book} />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </div>
    )
}

export { Home }


