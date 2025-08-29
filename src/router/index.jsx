import React, { lazy } from 'react';
import { Navigate } from 'react-router-dom';
import Layout from '../components/layout/Sidebar.jsx';
import RequireAuth from './RequireAuth.jsx';
import RequireRole from './RequireRole.jsx';

const Login = lazy(() => import('../pages/auth/Login.jsx'));
const Register = lazy(() => import('../pages/auth/Register.jsx'));
const Dashboard = lazy(() => import('../pages/Dashboard.jsx'));
const Transactions = lazy(() => import('../pages/Transactions.jsx'));
const Categories = lazy(() => import('../pages/Categories.jsx'));
const Users = lazy(() => import('../pages/Users.jsx'));
const Profile = lazy(() => import('../pages/Profile.jsx'));
const NotFound = lazy(() => import('../pages/NotFound.jsx'));

const routes = [
  { path: '/', element: <Navigate to="/dashboard" /> },
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  {
    path: '/',
    element:
      <RequireAuth>
        <Layout />
      </RequireAuth>,
    children: [
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'transactions', element: <Transactions /> },
      { path: 'categories', element: <RequireRole roles={['admin']}><Categories /></RequireRole> },
      { path: 'users', element: <RequireRole roles={['admin']}><Users /></RequireRole> },
      { path: 'profile', element: <Profile /> }
    ]
  },
  { path: '*', element: <NotFound /> }
];

export default routes;
