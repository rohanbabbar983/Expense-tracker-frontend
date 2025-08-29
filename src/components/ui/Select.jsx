import React from 'react';
export default function Select({ label, children, error, ...props }) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="text-gray-700">{label}</span>
      <select
        {...props}
        className="w-full rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent px-3 py-2"
      >
        {children}
      </select>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  );
}
