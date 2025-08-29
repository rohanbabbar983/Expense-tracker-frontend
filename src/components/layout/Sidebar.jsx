import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import Topbar from './Topbar.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import clsx from 'clsx';

const NavItem = ({ to, label, icon }) => (
  <NavLink
    to={to}
    className={({ isActive }) => clsx(
      'flex items-center gap-3 px-3 py-2 rounded-md hover:bg-brand-50 transition',
      isActive ? 'bg-brand-50 text-brand-700' : 'text-gray-700'
    )}
  >
    <span className="text-lg">{icon}</span>
    <span>{label}</span>
  </NavLink>
);

export default function Layout() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <Topbar />
      <div className="mx-auto max-w-7xl px-4 py-6 grid grid-cols-12 gap-6">
        <aside className="col-span-12 md:col-span-3 lg:col-span-2 space-y-2">
          <NavItem to="/dashboard" label="Dashboard" icon="📊" />
          <NavItem to="/transactions" label="Transactions" icon="🧾" />
          {user?.role === 'admin' && (
            <>
              <NavItem to="/categories" label="Categories" icon="🏷️" />
              <NavItem to="/users" label="Users" icon="👥" />
            </>
          )}
        </aside>
        <main className="col-span-12 md:col-span-9 lg:col-span-10">
          <div className="page-enter page-enter-active">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
