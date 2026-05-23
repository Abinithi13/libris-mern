import React, { useState, useEffect } from 'react'
import { useLocation } from "react-router-dom"
import {  
  ProductCard,
  useSearchBar,
  Pagination,
  useProductAvailable
} from "../../index"
import Skeleton from "../../Components/Skeleton/Skeleton"
import { BsFilter, BsArrowDownUp, BsX } from "react-icons/bs"
import "./Shop.css"
import api from '../../api/axios'

function Shop() {
    const { productsAvailableList, productFilterOptions, dispatchProductFilterOptions } = useProductAvailable()
    const { searchBarTerm } = useSearchBar()
    const [currentPage, setCurrentPage] = useState(1)
    const [productsPerPage] = useState(12)
    const [books, setBooks] = useState([]);
    const [totalBooks, setTotalBooks] = useState(0);
    const [loading, setLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchBarTerm, productFilterOptions]);
    
    useEffect(() => {
        const fetchBooks = async () => {
            try {
                setLoading(true);
                let params = new URLSearchParams();
                params.append('page', currentPage);
                params.append('limit', productsPerPage);

                if (searchBarTerm) params.append('search', searchBarTerm);
                
                // Price range
                if (productFilterOptions.minPrice > 0) params.append('minPrice', productFilterOptions.minPrice);
                if (productFilterOptions.maxPrice < 1200) params.append('maxPrice', productFilterOptions.maxPrice);
                
                // Genres
                const activeGenres = ['Fiction', 'Thriller', 'Tech', 'Philosophy', 'Romance', 'Manga', 'SelfHelp']
                    .filter(cat => productFilterOptions[cat.charAt(0).toLowerCase() + cat.slice(1)]);
                if (activeGenres.length > 0 && activeGenres.length < 7) {
                    params.append('genre', activeGenres.join(','));
                }

                // eBook / Physical
                if (productFilterOptions.isEbook === 'true') params.append('isEbook', 'true');
                if (productFilterOptions.isEbook === 'false') params.append('isEbook', 'false');

                // Rentals
                if (productFilterOptions.showRentals) params.append('availableForRent', 'true');

                // Rating
                if (productFilterOptions.minRating > 1) params.append('minRating', productFilterOptions.minRating);

                // Sort
                if (productFilterOptions.sortBy) params.append('sort', productFilterOptions.sortBy);

                const res = await api.get(`/books?${params.toString()}`);
                if (res.data?.success) {
                    setBooks(res.data.data.books);
                    setTotalBooks(res.data.data.totalBooks);
                }
            } catch (error) {
                console.error("Shop fetch error", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBooks();
    }, [currentPage, searchBarTerm, productFilterOptions]);

    const LoadingGrid = () => (
        <div className="product-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="skeleton-card-container">
                    <Skeleton height="320px" />
                    <Skeleton height="24px" width="80%" />
                    <Skeleton height="20px" width="60%" />
                </div>
            ))}
        </div>
    )

    return (
        <div className="shop-page-wrapper">
            <div className="shop-mobile-controls">
                <button className="mobile-action-btn" onClick={() => setShowFilters(true)}>
                    <BsFilter /> Filters
                </button>
                <div className="divider"></div>
                <button className="mobile-action-btn">
                    <BsArrowDownUp /> Sort
                </button>
            </div>

            <div className="container shop-layout">
                {/* Desktop Sidebar */}
                <aside className="shop-sidebar-desktop">
                    <div className="sidebar-sticky-content">
                        <div className="filter-header">
                            <h3>Filters</h3>
                            <button onClick={() => dispatchProductFilterOptions({type:"RESET_DEFAULT_FILTERS"})}>Clear All</button>
                        </div>

                        <div className="filter-section">
                            <h4>Price Range</h4>
                            <input 
                                type="range" 
                                min="0" 
                                max="1200" 
                                value={productFilterOptions.maxPrice}
                                onChange={(e) => dispatchProductFilterOptions({type: "UPDATE_MAX_PRICE_RANGE_FILTER", maxPrice: e.target.value})}
                            />
                            <div className="price-labels">
                                <span>₹0</span>
                                <span>₹{productFilterOptions.maxPrice}</span>
                            </div>
                        </div>

                        <div className="filter-section">
                            <h4>Format</h4>
                            <div className="filter-options-group">
                                <label className="filter-radio">
                                    <input 
                                        type="radio" 
                                        name="format" 
                                        checked={productFilterOptions.isEbook === 'all'}
                                        onChange={() => dispatchProductFilterOptions({type: "UPDATE_EBOOK_FILTER", payload: 'all'})}
                                    />
                                    <span>All Formats</span>
                                </label>
                                <label className="filter-radio">
                                    <input 
                                        type="radio" 
                                        name="format" 
                                        checked={productFilterOptions.isEbook === 'true'}
                                        onChange={() => dispatchProductFilterOptions({type: "UPDATE_EBOOK_FILTER", payload: 'true'})}
                                    />
                                    <span>eBooks</span>
                                </label>
                                <label className="filter-radio">
                                    <input 
                                        type="radio" 
                                        name="format" 
                                        checked={productFilterOptions.isEbook === 'false'}
                                        onChange={() => dispatchProductFilterOptions({type: "UPDATE_EBOOK_FILTER", payload: 'false'})}
                                    />
                                    <span>Physical Books</span>
                                </label>
                            </div>
                        </div>

                        <div className="filter-section">
                            <h4>Availability</h4>
                            <label className="filter-checkbox">
                                <input 
                                    type="checkbox" 
                                    checked={productFilterOptions.showRentals}
                                    onChange={() => dispatchProductFilterOptions({type: "UPDATE_RENTAL_FILTER"})}
                                />
                                <span>Available for Rent</span>
                            </label>
                        </div>

                        <div className="filter-section">
                            <h4>Categories</h4>
                            {['Fiction', 'Thriller', 'Tech', 'Philosophy', 'Romance', 'Manga', 'SelfHelp'].map(cat => {
                                const key = cat.charAt(0).toLowerCase() + cat.slice(1);
                                return (
                                    <label key={cat} className="filter-checkbox">
                                        <input 
                                            type="checkbox" 
                                            checked={productFilterOptions[key]}
                                            onChange={(e) => dispatchProductFilterOptions({
                                                type: "GENRE_CHANGE", 
                                                payload: { genre: key, checked: e.target.checked }
                                            })}
                                        />
                                        <span>{cat}</span>
                                    </label>
                                );
                            })}
                        </div>

                        <div className="filter-section">
                            <h4>Ratings</h4>
                            {[4, 3, 2].map(star => (
                                <label key={star} className="filter-radio">
                                    <input 
                                        type="radio" 
                                        name="rating" 
                                        checked={productFilterOptions.minRating === star}
                                        onChange={() => dispatchProductFilterOptions({type: "UPDATE_MINIMUM_RATING_FILTER", minRating: star})}
                                    />
                                    <span>{star} Stars & Up</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="shop-main-content">
                    <div className="shop-results-header">
                        <h2>Showing {totalBooks} books</h2>
                        <div className="desktop-sort">
                            <span>Sort by:</span>
                            <select 
                                value={productFilterOptions.sortBy || 'newest'}
                                onChange={(e) => dispatchProductFilterOptions({type: "UPDATE_SORT_FILTER", payload: e.target.value})}
                            >
                                <option value="newest">Newest Arrivals</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                                <option value="rating">Best Rated</option>
                            </select>
                        </div>
                    </div>


                    {loading ? <LoadingGrid /> : (
                        <>
                            <div className="product-grid">
                                {books.map(book => (
                                    <ProductCard key={book._id} productdetails={book} />
                                ))}
                            </div>
                            <Pagination 
                                productsPerPage={productsPerPage} 
                                totalProducts={totalBooks}
                                paginate={setCurrentPage}
                            />
                        </>
                    )}
                </main>
            </div>

            {/* Mobile Filter Drawer */}
            <div className={`filter-drawer ${showFilters ? 'open' : ''}`}>
                <div className="drawer-overlay" onClick={() => setShowFilters(false)}></div>
                <div className="drawer-container">
                    <div className="drawer-header">
                        <h3>Filters</h3>
                        <button className="close-btn" onClick={() => setShowFilters(false)}><BsX /></button>
                    </div>
                    <div className="drawer-body">
                        {/* Repeat filter sections for mobile */}
                        <div className="filter-section">
                            <h4>Price Range</h4>
                            <input type="range" min="0" max="1200" />
                        </div>
                        <div className="filter-section">
                            <h4>Categories</h4>
                            {['Fiction', 'Thriller', 'Tech', 'Philosophy', 'Romance', 'Manga'].map(cat => (
                                <label key={cat} className="filter-checkbox">
                                    <input type="checkbox" />
                                    <span>{cat}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    <div className="drawer-footer">
                        <button className="reset-btn" onClick={() => dispatchProductFilterOptions({type:"RESET_DEFAULT_FILTERS"})}>Reset</button>
                        <button className="apply-btn" onClick={() => setShowFilters(false)}>Apply Filters</button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export { Shop }

