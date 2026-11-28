import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './ui';

export default function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Spinner />;
  if (!admin) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />;
  if (admin.mustChangePassword && loc.pathname !== '/admin/change-password') return <Navigate to="/admin/change-password" replace />;
  return children;
}
