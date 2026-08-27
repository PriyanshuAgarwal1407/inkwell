// Login Page - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Loader2,
  UserCheck,
  Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/AlertMessage';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from;
  const redirectTo = from
    ? `${from.pathname}${from.search || ''}${from.hash || ''}`
    : '/';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (error) setError('');
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please provide both email and password.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await login(trimmedEmail, password);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('priyanshu@gmail.com');
    setPassword('password123');
    setError('');
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full surface-card p-6 sm:p-8 animate-fade-up">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ink-600 mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-ink-600" />
            Welcome back
          </div>
          <h1 className="font-display text-3xl font-semibold text-coal tracking-tight">
            Sign in to Inkwell
          </h1>
          <p className="text-sm text-coal-mute mt-2">
            Continue writing, editing drafts, and managing your posts
          </p>
        </div>

        {/* Redirect Context Banner */}
        {from && (
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-paper-line bg-ink-50/70 px-3.5 py-2.5 text-xs text-coal-soft">
            <Info className="w-4 h-4 text-ink-600 shrink-0" aria-hidden="true" />
            <span>Please sign in to access that page.</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-4">
            <AlertMessage message={error} onDismiss={() => setError('')} />
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="field-label">
              Email address
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-coal-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="login-email"
                name="email"
                type="email"
                required
                autoFocus
                autoComplete="email"
                disabled={loading}
                placeholder="you@example.com"
                value={email}
                onChange={handleEmailChange}
                className="field-input pl-10 w-full disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="field-label">
              Password
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-coal-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                disabled={loading}
                placeholder="Enter your password"
                value={password}
                onChange={handlePasswordChange}
                className="field-input pl-10 pr-10 w-full disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={loading}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-coal-mute hover:text-coal hover:bg-ink-50 transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full inline-flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                Sign in
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-paper-line" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-3 text-coal-mute">Quick preview</span>
          </div>
        </div>

        {/* Demo Account Action */}
        <button
          type="button"
          onClick={fillDemo}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-paper-line bg-ink-50/50 px-4 py-2.5 text-xs font-medium text-ink-700 hover:bg-ink-50 hover:border-ink-600/30 transition-colors disabled:opacity-60"
        >
          <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Fill demo account (priyanshu@gmail.com)</span>
        </button>

        {/* Footer Link */}
        <p className="text-xs text-coal-mute text-center mt-6">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            state={location.state}
            className="text-ink-700 font-semibold hover:underline"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;