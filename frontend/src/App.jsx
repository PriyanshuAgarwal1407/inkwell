// App Component - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React, { Suspense, lazy, useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy-loaded pages for code splitting and faster initial load
const HomePage = lazy(() => import('./pages/HomePage'));
const BlogDetailPage = lazy(() => import('./pages/BlogDetailPage'));
const CreateBlogPage = lazy(() => import('./pages/CreateBlogPage'));
const EditBlogPage = lazy(() => import('./pages/EditBlogPage'));
const MyBlogsPage = lazy(() => import('./pages/MyBlogsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const AuthorPage = lazy(() => import('./pages/AuthorPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Resets scroll position on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

// Accessible fallback while lazy chunks load
function PageLoader() {
  return (
    <div
      className="flex items-center justify-center min-h-[60vh]"
      role="status"
      aria-label="Loading page"
    >
      <div className="w-8 h-8 border-4 border-coal/20 border-t-coal rounded-full animate-spin" />
    </div>
  );
}

// Prevents a single page crash from breaking Navbar/Footer
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Route rendering error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
          <h1 className="text-2xl font-semibold mb-2">Something went wrong</h1>
          <p className="text-coal/70 mb-4">
            An unexpected error occurred while loading this page.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-coal text-white rounded hover:opacity-90 transition"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <ScrollToTop />

        <div className="flex flex-col min-h-screen text-coal">
          <Navbar />

          <main id="main-content" className="flex-grow">
            <ErrorBoundary>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/blogs/:id" element={<BlogDetailPage />} />
                  <Route path="/authors/:id" element={<AuthorPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  {/* Protected Routes */}
                  <Route element={<ProtectedRoute />}>
                    <Route path="/create" element={<CreateBlogPage />} />
                    <Route path="/edit/:id" element={<EditBlogPage />} />
                    <Route path="/my-blogs" element={<MyBlogsPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                  </Route>

                  {/* Fallback */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </main>

          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;