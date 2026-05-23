import React, { createContext, useContext, useState, useEffect } from 'react';
import deliveryApi from '../api/deliveryAxios';

const DeliveryAuthContext = createContext();

export const DeliveryAuthProvider = ({ children }) => {
  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkPartner = async () => {
      const token = localStorage.getItem('deliveryToken');
      if (token) {
        try {
          const res = await deliveryApi.get('/delivery/profile');
          if (res.data.success) {
            setPartner(res.data.data);
          }
        } catch (err) {
          localStorage.removeItem('deliveryToken');
        }
      }
      setLoading(false);
    };
    checkPartner();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await deliveryApi.post('/delivery/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('deliveryToken', res.data.data.accessToken);
        setPartner(res.data.data.partner);
        return { success: true };
      }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Login failed' };
    }
  };

  const logout = async () => {
    localStorage.removeItem('deliveryToken');
    setPartner(null);
  };

  return (
    <DeliveryAuthContext.Provider value={{ partner, loading, login, logout }}>
      {children}
    </DeliveryAuthContext.Provider>
  );
};

export const useDeliveryAuth = () => useContext(DeliveryAuthContext);
