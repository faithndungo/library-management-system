import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { token, user } = useAuth();
  const location = useLocation();
  const activeToken = token || localStorage.getItem('token');

  if (!activeToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && roles.length > 0) {
    const userRole = user?.role;
    if (!userRole || !roles.includes(userRole)) {
      return (
        <div className="detail-container">
          <div className="state-container" role="alert">
            <div className="state-icon">🔒</div>
            <h2 className="state-title">Access Denied</h2>
            <p className="state-text">
              This page requires {roles.join(' or ')} privileges.
            </p>
            <Link to="/" className="retry-btn">
              Return to Catalog
            </Link>
          </div>
        </div>
      );
    }
  }

  return children;
}
