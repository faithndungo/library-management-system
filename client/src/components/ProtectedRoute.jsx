import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { token } = useAuth();
  const location = useLocation();
  const activeToken = token || localStorage.getItem('token');

  if (!activeToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
