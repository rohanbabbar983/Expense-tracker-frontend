import React from 'react';
import { useAuth } from '../hooks/useAuth.js';

export default function RequireRole({ roles = [], children }) {
  const { user } = useAuth();
  if (!user) return null;
  if (!roles.includes(user.role)) {
    return (
      <div className="p-6">
        <h2 className="text-xl font-semibold">Access denied</h2>
        <p className="text-gray-600">You don’t have permission to view this page.</p>
      </div>
    );
  }
  return children;
}
