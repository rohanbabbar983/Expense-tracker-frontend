import React from 'react';
import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div className="min-h-[60vh] grid place-items-center">
      <div className="text-center space-y-3">
        <div className="text-7xl">🧭</div>
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="text-gray-600">Let’s get you back to safety.</p>
        <Link to="/dashboard" className="text-brand-700 underline">Go to Dashboard</Link>
      </div>
    </div>
  );
}
