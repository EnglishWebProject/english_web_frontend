import { Navigate, Outlet } from 'react-router-dom';
import { getJwtExpirationMs } from '../utils/jwt';

export default function ProtectedRoute() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
  const expiresAt = getJwtExpirationMs(currentUser?.token);
  const isAuthenticated = Boolean(
    currentUser?.id
    && currentUser?.token
    && expiresAt
    && expiresAt > Date.now()
  );

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
