import React from 'react';
import { NavLink } from 'react-router-dom';
import { BsHouse, BsHouseFill, BsShop, BsHeart, BsHeartFill, BsCart, BsCartFill, BsPerson, BsPersonFill } from 'react-icons/bs';
import { useWishlist, useCart } from '../../index';
import './BottomNav.css';

function BottomNav() {
    const { wishlistCount } = useWishlist();
    const { cartCount } = useCart();

    return (
        <nav className="bottom-nav">
            <NavLink to="/" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
                {({ isActive }) => (
                    <>
                        {isActive ? <BsHouseFill /> : <BsHouse />}
                        <span>Home</span>
                    </>
                )}
            </NavLink>
            <NavLink to="/shop" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
                <BsShop />
                <span>Shop</span>
            </NavLink>
            <NavLink to="/wishlist" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
                {({ isActive }) => (
                    <div className="bottom-nav-icon-wrapper">
                        {isActive ? <BsHeartFill /> : <BsHeart />}
                        {wishlistCount > 0 && <span className="bottom-nav-badge">{wishlistCount}</span>}
                        <span>Wishlist</span>
                    </div>
                )}
            </NavLink>
            <NavLink to="/cart" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
                {({ isActive }) => (
                    <div className="bottom-nav-icon-wrapper">
                        {isActive ? <BsCartFill /> : <BsCart />}
                        {cartCount > 0 && <span className="bottom-nav-badge">{cartCount}</span>}
                        <span>Cart</span>
                    </div>
                )}
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
                {({ isActive }) => (
                    <>
                        {isActive ? <BsPersonFill /> : <BsPerson />}
                        <span>Account</span>
                    </>
                )}
            </NavLink>
        </nav>
    );
}

export { BottomNav };
