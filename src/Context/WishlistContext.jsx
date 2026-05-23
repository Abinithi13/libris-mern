import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const { isAuthenticated } = useAuth();

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlistItems([]);
      setWishlistCount(0);
      return;
    }
    try {
      const res = await api.get('/wishlist');
      if (res.data?.success) {
        const books = res.data.data.books;
        setWishlistItems(books);
        setWishlistCount(books.length);
      }
    } catch (error) {
      console.error('Failed to fetch wishlist', error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const toggleWishlist = async (bookId) => {
    try {
      await api.post('/wishlist/add', { bookId });
      fetchWishlist();
    } catch (error) {
      console.error('Failed to toggle wishlist', error);
    }
  };

  const isInWishlist = (bookId) => {
    return wishlistItems.some((item) => item.bookId._id === bookId || item.bookId === bookId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount,
        toggleWishlist,
        isInWishlist,
        fetchWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlistContext = () => useContext(WishlistContext);
