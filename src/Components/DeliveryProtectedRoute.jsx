import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../Context/AuthContext';
import Lottie from "react-lottie";
import LoadingLottie from "../Assets/Lottie/loading-0.json";

export const DeliveryProtectedRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  const loadingObj = {
    loop: true,
    autoplay: true,
    animationData: LoadingLottie,
    rendererSettings: {
      preserveAspectRatio: 'xMidYMid slice'
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}>
        <Lottie options={loadingObj} height={380} />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'delivery_staff') {
    return <Navigate to="/login" replace />;
  }

  return children;
};
