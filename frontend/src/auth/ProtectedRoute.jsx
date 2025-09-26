import React from 'react';
import { Navigate } from 'react-router-dom';
import { hasSession } from '../session';

export default function ProtectedRoute({ children }) {
  if (!hasSession()) return <Navigate to="/" replace />;
  return children;
}