import React from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import Button from '../ui/Button.jsx';
import { Link } from 'react-router-dom';

export default function Topbar() {
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 border-b">
      <div className="mx-auto max-w-7xl px-4 h-14 flex items-center justify-between">
        <Link to="/dashboard" className="font-semibold text-brand-700">💸 Finance Tracker</Link>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600 hidden sm:inline">Hi, {user?.name} ({user?.role})</span>
          <Link to="/profile" className="text-sm underline">Profile</Link>
          <Button onClick={logout}>Logout</Button>
        </div>
      </div>
    </header>
  );
}
