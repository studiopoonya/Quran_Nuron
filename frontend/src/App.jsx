import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute, GuestRoute } from '@/components/auth/ProtectedRoute';
import { SurahDetailSkeleton } from '@/components/ui/SkeletonLoader';

const LoginPage            = lazy(() => import('@/pages/LoginPage'));
const RegisterPage         = lazy(() => import('@/pages/RegisterPage'));
const AdminDashboard       = lazy(() => import('@/pages/AdminDashboard'));
const HomePage             = lazy(() => import('@/pages/HomePage'));
const QuranPage            = lazy(() => import('@/pages/QuranPage'));
const SurahDetailPage      = lazy(() => import('@/pages/SurahDetailPage'));
const ShalatPage           = lazy(() => import('@/pages/ShalatPage'));
const QiblatPage           = lazy(() => import('@/pages/QiblatPage'));
const GamePage             = lazy(() => import('@/pages/GamePage'));
const GameTebakAyatPage    = lazy(() => import('@/pages/GameTebakAyatPage'));
const GameSambungAyatPage  = lazy(() => import('@/pages/GameSambungAyatPage'));
const DoaLandingPage       = lazy(() => import('@/pages/DoaLandingPage'));
const NabiPage             = lazy(() => import('@/pages/NabiPage'));
const NabiDetailPage       = lazy(() => import('@/pages/NabiDetailPage'));
const DoaPage              = lazy(() => import('@/pages/DoaPage'));
const DoaDetailPage        = lazy(() => import('@/pages/DoaDetailPage'));
const DzikirPage           = lazy(() => import('@/pages/DzikirPage'));
const ComingSoonPage       = lazy(() => import('@/pages/ComingSoonPage'));

function PageFallback() {
  return <SurahDetailSkeleton />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>

            {/* Guest only (belum login) */}
            <Route path="/login"    element={<GuestRoute><LoginPage /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />

            {/* Admin only */}
            <Route path="/admin" element={
              <ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>
            } />

            {/* User (harus login) */}
            <Route path="/" element={
              <ProtectedRoute><HomePage /></ProtectedRoute>
            } />
            <Route path="/quran" element={
              <ProtectedRoute><QuranPage /></ProtectedRoute>
            } />
            <Route path="/quran/:id" element={
              <ProtectedRoute><SurahDetailPage /></ProtectedRoute>
            } />

            {/* Feature pages */}
            <Route path="/shalat"              element={<ProtectedRoute><ShalatPage /></ProtectedRoute>} />
            <Route path="/qiblat"              element={<ProtectedRoute><QiblatPage /></ProtectedRoute>} />
            <Route path="/game"                element={<ProtectedRoute><GamePage /></ProtectedRoute>} />
            <Route path="/game/tebak-ayat"     element={<ProtectedRoute><GameTebakAyatPage /></ProtectedRoute>} />
            <Route path="/game/sambung-ayat"   element={<ProtectedRoute><GameSambungAyatPage /></ProtectedRoute>} />
            <Route path="/kisah"               element={<ProtectedRoute><NabiPage /></ProtectedRoute>} />
            <Route path="/kisah/:id"           element={<ProtectedRoute><NabiDetailPage /></ProtectedRoute>} />
            <Route path="/doa"                 element={<ProtectedRoute><DoaLandingPage /></ProtectedRoute>} />
            <Route path="/doa/list"            element={<ProtectedRoute><DoaPage /></ProtectedRoute>} />
            <Route path="/doa/:id"             element={<ProtectedRoute><DoaDetailPage /></ProtectedRoute>} />
            <Route path="/dzikir"              element={<ProtectedRoute><DzikirPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
