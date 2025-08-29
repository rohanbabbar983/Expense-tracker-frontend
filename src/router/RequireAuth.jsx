import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export default function RequireAuth({ children }) {
  const { token, user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;
  if (!token || !user) return <Navigate to="/login" replace state={{ from: location }} />;

  return children;
}
