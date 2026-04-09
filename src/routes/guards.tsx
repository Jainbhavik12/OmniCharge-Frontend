import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppSelector } from '../shared/hooks/redux';
import { FullPageLoader } from '../shared/components';

export const ProtectedRoute: React.FC = () => {
  const { isAuthenticated, user } = useAppSelector((s) => s.auth);
  if (isAuthenticated && !user) return <FullPageLoader />;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export const AdminRoute: React.FC = () => {
  const { isAuthenticated, user } = useAppSelector((s) => s.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!user) return <FullPageLoader />;
  if (user?.role !== 'ROLE_ADMIN') return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};

export const PublicRoute: React.FC = () => {
  const { isAuthenticated, user } = useAppSelector((s) => s.auth);
  if (!isAuthenticated) return <Outlet />;
  if (!user) return <FullPageLoader />;
  return <Navigate to="/dashboard" replace />;
};
