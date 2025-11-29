import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useThemeStore } from './store/themeStore';

// Lazy load components for code splitting
const Login = lazy(() => import('./components/Login').then((m) => ({ default: m.Login })));
const Signup = lazy(() => import('./components/Signup').then((m) => ({ default: m.Signup })));
const Studio = lazy(() => import('./components/Studio').then((m) => ({ default: m.Studio })));

// Loading fallback component
const LoadingFallback = (): JSX.Element => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
  </div>
);

function App(): JSX.Element {
  const { initializeAuth, isAuthenticated } = useAuthStore();
  const { isDark } = useThemeStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route
            path="/"
            element={<Navigate to={isAuthenticated ? '/studio' : '/login'} replace />}
          />
          <Route
            path="/login"
            element={isAuthenticated ? <Navigate to="/studio" replace /> : <Login />}
          />
          <Route
            path="/signup"
            element={isAuthenticated ? <Navigate to="/studio" replace /> : <Signup />}
          />
          <Route
            path="/studio"
            element={isAuthenticated ? <Studio /> : <Navigate to="/login" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
