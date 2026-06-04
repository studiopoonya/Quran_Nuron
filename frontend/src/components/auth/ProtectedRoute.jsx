import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

function FullPageSpinner() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-primary-900 border-t-transparent
                        rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">Memuat...</p>
      </div>
    </div>
  );
}

/**
 * Route yang hanya bisa diakses user yang sudah login.
 * Jika adminOnly=true, hanya admin yang bisa masuk.
 */
export function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/quran" replace />;
  }

  return children;
}

/**
 * Route yang hanya bisa diakses saat BELUM login (login, register).
 * Kalau sudah login, redirect ke halaman yang sesuai.
 */
export function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <FullPageSpinner />;

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/quran'} replace />;
  }

  return children;
}
