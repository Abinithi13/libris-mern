import React, { useState } from 'react'
import './Navbar.css'
import { Link, useLocation, useNavigate } from "react-router-dom"
import { 
    useUserLogin, 
    useWishlist, 
    useCart, 
    useOrders, 
    useSearchBar, 
    useLanguage, 
    useTheme,
    useProductAvailable
} from "../../index"
import { BsShopWindow, BsFillBagFill, BsSearch, BsMoon, BsSun, BsArrowLeft, BsSpeedometer2 } from "react-icons/bs"
import { HiMenuAlt3, HiX } from "react-icons/hi"
import { FaHeart, FaShoppingCart, FaUserCircle, FaCalendarCheck } from "react-icons/fa"

function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { productsAvailableList, dispatchProductFilterOptions } = useProductAvailable()
    const { wishlistCount } = useWishlist()

    const { cartCount } = useCart()
    const { userOrders } = useOrders()
    const { isAuthenticated, user, logout } = useUserLogin()
    const { language, changeLanguage, t } = useLanguage()
    const { theme, toggleTheme } = useTheme()
    
    const location = useLocation()
    const navigate = useNavigate()
    const { searchBarTerm, setSearchBarTerm } = useSearchBar()

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
    const closeMenu = () => setIsMenuOpen(false);

    const handleSearch = (e) => {
        setSearchBarTerm(e.target.value);
        if (location.pathname !== "/shop") {
            navigate("/shop");
        }
    }

    const logoutUser = async () => {
        await logout();
        closeMenu();
    }

    const isAuthPage = ['/login', '/signup'].includes(location.pathname);
    const isHomePage = location.pathname === '/';
    const canGoBack = !isHomePage && !isAuthPage;

    const isReaderPage = location.pathname.startsWith('/reader');
    const headerClassName = isReaderPage ? 'navbar-header non-fixed' : 'navbar-header';
    return (
        <header className={headerClassName}>
            <nav className="navbar-container">
                {/* Brand Logo & Back Button */}
                <div className="navbar-left-section">
                    {canGoBack && (
                        <button className="back-btn" onClick={() => navigate(-1)}>
                            <BsArrowLeft />
                        </button>
                    )}
                    <Link to="/" className="navbar-brand" onClick={closeMenu}>
                        <span className="brand-logo">L</span>
                        <span className="brand-name">Libris</span>
                    </Link>
                </div>

                {/* Desktop Search Bar */}
                {!isAuthPage && (
                    <div className="navbar-search-desktop">
                        <div className="search-input-wrapper">
                            <BsSearch className="search-icon" />
                            <input 
                                type="text"
                                placeholder={t('search_placeholder')}
                                value={searchBarTerm}
                                onChange={handleSearch}
                            />
                        </div>
                    </div>
                )}

                {/* Desktop Navigation Links */}
                <div className="navbar-links-desktop">
                    <div className="nav-actions">
                        <button className="theme-toggle-btn" onClick={toggleTheme}>
                            {theme === 'light' ? <BsMoon /> : <BsSun />}
                        </button>

                        <select 
                            className="lang-select"
                            value={language} 
                            onChange={(e) => changeLanguage(e.target.value)}
                        >
                            <option value="en">EN</option>
                            <option value="hi">HI</option>
                            <option value="ta">TA</option>
                            <option value="te">TE</option>
                            <option value="ml">ML</option>
                        </select>

                        <Link to="/shop" className="nav-icon-link" title={t('shop')}>
                            <BsShopWindow />
                        </Link>

                        <Link to="/shop" className="nav-text-link" onClick={() => dispatchProductFilterOptions({type: "UPDATE_EBOOK_FILTER", payload: 'true'})}>
                            eBooks
                        </Link>

                        {user?.role === 'admin' && (
                            <Link to="/admin" className="nav-admin-direct-link">
                                Admin Dashboard
                            </Link>
                        )}


                        <Link to="/wishlist" className="nav-icon-link" title={t('wishlist')}>
                            <div className="badge-wrapper">
                                <FaHeart />
                                {wishlistCount > 0 && <span className="badge">{wishlistCount}</span>}
                            </div>
                        </Link>

                        <Link to="/cart" className="nav-icon-link" title={t('cart')}>
                            <div className="badge-wrapper">
                                <FaShoppingCart />
                                {cartCount > 0 && <span className="badge">{cartCount}</span>}
                            </div>
                        </Link>

                        {isAuthenticated ? (
                            <div className="user-nav-section">
                                <Link to="/profile" className="nav-icon-link profile-trigger">
                                    <FaUserCircle />
                                </Link>
                                <div className="user-dropdown">
                                    <div className="dropdown-header">
                                        <div className="user-info-meta">
                                            <p className="user-name">Hi, {user?.name}</p>
                                            {user?.role === 'admin' && <span className="admin-badge-nav">ADMIN</span>}
                                        </div>
                                        <div className="coins-badge">
                                            🪙 {user?.librisCoins || 0}
                                        </div>
                                    </div>
                                    <div className="dropdown-links">
                                        {user?.role === 'admin' && (
                                            <Link to="/admin" className="admin-panel-link" onClick={closeMenu}>
                                                Dashboard
                                            </Link>
                                        )}
                                        <Link to="/orders" onClick={closeMenu}>My Orders</Link>
                                        <Link to="/rentals" onClick={closeMenu}>Rentals</Link>
                                        <button onClick={logoutUser} className="logout-btn">Logout</button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <Link to="/login" className="login-btn-premium">Login</Link>
                        )}
                    </div>
                </div>

                {/* Mobile Icons and Menu Toggle */}
                <div className="navbar-mobile-controls">
                    <button className="theme-toggle-btn" onClick={toggleTheme}>
                        {theme === 'light' ? <BsMoon /> : <BsSun />}
                    </button>
                    {!isAuthPage && (
                        <button className="mobile-search-toggle" onClick={() => navigate('/shop')}>
                            <BsSearch />
                        </button>
                    )}
                    <Link to="/cart" className="nav-icon-link mobile-cart">
                        <div className="badge-wrapper">
                            <FaShoppingCart />
                            {cartCount > 0 && <span className="badge">{cartCount}</span>}
                        </div>
                    </Link>
                    <button className="menu-toggle-btn" onClick={toggleMenu}>
                        {isMenuOpen ? <HiX /> : <HiMenuAlt3 />}
                    </button>
                </div>
            </nav>

            {/* Mobile Sidebar Drawer */}
            <div className={`mobile-drawer ${isMenuOpen ? 'open' : ''}`}>
                <div className="drawer-overlay" onClick={closeMenu}></div>
                <div className="drawer-content">
                    <div className="drawer-header">
                        <Link to="/" className="navbar-brand" onClick={closeMenu}>
                            <span className="brand-logo">L</span>
                            <span className="brand-name">Libris</span>
                        </Link>
                        <button className="close-drawer" onClick={closeMenu}><HiX /></button>
                    </div>

                    <div className="drawer-body">
                        {isAuthenticated && (
                            <div className="drawer-user-info">
                                <FaUserCircle className="user-avatar" />
                                <div className="user-details">
                                    <p className="user-name">{user?.name}</p>
                                    <p className="user-coins">🪙 {user?.librisCoins || 0} Coins</p>
                                </div>
                            </div>
                        )}

                        <div className="drawer-links">
                            <Link to="/shop" onClick={closeMenu}><BsShopWindow /> {t('shop')}</Link>
                            <Link to="/wishlist" onClick={closeMenu}>
                                <FaHeart /> {t('wishlist')} 
                                {wishlistCount > 0 && <span className="count-label">({wishlistCount})</span>}
                            </Link>
                            <Link to="/orders" onClick={closeMenu}><BsFillBagFill /> My Orders</Link>
                            <Link to="/rentals" onClick={closeMenu}><FaCalendarCheck /> Rentals</Link>
                            <Link to="/profile" onClick={closeMenu}><FaUserCircle /> My Profile</Link>
                            {user?.role === 'admin' && (
                                <Link to="/admin" onClick={closeMenu} className="admin-link-mobile">
                                    <BsSpeedometer2 /> Admin Dashboard
                                </Link>
                            )}
                        </div>

                        <div className="drawer-footer">
                            <div className="drawer-lang">
                                <span>Language:</span>
                                <select 
                                    value={language} 
                                    onChange={(e) => changeLanguage(e.target.value)}
                                >
                                    <option value="en">English</option>
                                    <option value="hi">हिन्दी</option>
                                    <option value="ta">தமிழ்</option>
                                    <option value="te">తెలుగు</option>
                                    <option value="ml">മലയാളം</option>
                                </select>
                            </div>
                            {isAuthenticated ? (
                                <button onClick={logoutUser} className="drawer-logout-btn">Logout</button>
                            ) : (
                                <Link to="/login" onClick={closeMenu} className="drawer-login-btn">Login</Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    )
}

export {Navbar};


