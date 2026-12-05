import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// role="admin" -> only admins; no role -> any logged-in user
export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="page-loader">Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}
