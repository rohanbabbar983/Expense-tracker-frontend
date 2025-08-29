import React, { Suspense } from 'react';
import { useRoutes, Navigate } from 'react-router-dom';
import routes from './router/index.jsx';
import Spinner from './components/ui/Spinner.jsx';

export default function App() {
  const element = useRoutes(routes);
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center"><Spinner /></div>}>
      {element || <Navigate to="/login" />}
    </Suspense>
  );
}
