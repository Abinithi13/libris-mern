import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const OrdersContext = createContext();

export const OrdersProvider = ({ children }) => {
  const [userOrders, setUserOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalOrders: 0 });
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  const fetchOrders = useCallback(async (page = 1, limit = 10) => {
    if (!isAuthenticated) {
      setUserOrders([]);
      return;
    }
    setLoading(true);
    try {
      const res = await api.get(`/orders?page=${page}&limit=${limit}`);
      if (res.data?.success) {
        setUserOrders(res.data.data.orders);
        setPagination({
          page: res.data.data.page,
          totalPages: res.data.data.totalPages,
          totalOrders: res.data.data.totalOrders
        });
      }
    } catch (error) {
      console.error('Failed to fetch orders', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const createPaymentOrder = async (shippingAddress, coinsToUse = 0) => {
    try {
      const res = await api.post('/orders/create-payment-order', { shippingAddress, coinsToUse });
      return res.data; // contains success, data { razorpayOrderId, amount, currency, key, ... }
    } catch (error) {
      console.error('Failed to create payment order', error);
      throw error;
    }
  };

  const verifyPayment = async (paymentData) => {
    try {
      const res = await api.post('/orders/verify-payment', paymentData);
      if (res.data?.success) {
        fetchOrders(); // Refresh list
      }
      return res.data;
    } catch (error) {
      console.error('Failed to verify payment', error);
      throw error;
    }
  };



  return (
    <OrdersContext.Provider
      value={{
        userOrders,
        pagination,
        loading,
        createPaymentOrder,
        verifyPayment,
        fetchOrders
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
};

export const useOrdersContext = () => useContext(OrdersContext);
