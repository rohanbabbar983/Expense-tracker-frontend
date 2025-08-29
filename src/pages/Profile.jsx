import React from 'react';
import { useAuth } from '../hooks/useAuth.js';

export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h1 className="text-2xl font-semibold mb-4">Profile</h1>
      <div className="grid gap-3">
        <Info label="Name" value={user?.name} />
        <Info label="Email" value={user?.email} />
        <Info label="Role" value={user?.role} />
      </div>
    </div>
  );
}
function Info({ label, value }) {
  return (
    <div className="flex items-center gap-4">
      <div className="w-32 text-gray-600">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}
