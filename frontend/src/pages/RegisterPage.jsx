// Register Page - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  Loader2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/AlertMessage';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getPasswordStrength = (pwd) => {
  if (!pwd) return { score: 0, label: '', color: '' };
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score += 1;

  const levels = [
    { label: 'Too short', color: 'bg-red-500' },
    { label: 'Weak', color: 'bg-orange-500' },
    { label: 'Fair', color: 'bg-amber-500' },
    { label: 'Good', color: 'bg-emerald-500' },
    { label: 'Strong', color: 'bg-emerald-600' },
  ];

  return { score, ...levels[score] };
};

const RegisterPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

  const strength = useMemo(
    () => getPasswordStrength(formData.password),
    [formData.password]
  );

  const passwordsMatch =
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;

  const passwordsMismatch =
    formData.confirmPassword.length > 0 &&
    formData.password !== formData.confirmPassword;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const { password, confirmPassword } = formData;

    if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (trimmedName.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please provide a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await register(trimmedName, trimmedEmail, password);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full surface-card p-6 sm:p-8 animate-fade-up">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ink-600 mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-ink-600" />
            Join Inkwell
          </div>
          <h1 className="font-display text-3xl font-semibold text-coal tracking-tight">
            Create your account
          </h1>
          <p className="text-sm text-coal-mute mt-2">
            Start publishing stories and managing your drafts
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4">
            <AlertMessage message={error} onDismiss={() => setError('')} />
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Full Name */}
          <div>
            <label htmlFor="register-name" className="field-label">
              Full name
            </label>
            <div className="relative">
              <User
                className="w-4 h-4 text-coal-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="register-name"
                name="name"
                type="text"
                required
                autoFocus
                autoComplete="name"
                disabled={loading}
                placeholder="Priyanshu Agarwal"
                value={formData.name}
                onChange={handleChange}
                className="field-input pl-10 w-full disabled:opacity-60"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label htmlFor="register-email" className="field-label">
              Email address
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-coal-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="register-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                disabled={loading}
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                className="field-input pl-10 w-full disabled:opacity-60"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label htmlFor="register-password" className="field-label">
              Password
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-coal-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                disabled={loading}
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={handleChange}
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

            {/* Password Strength Meter */}
            {formData.password && (
              <div className="mt-2 space-y-1">
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`h-1 rounded-full transition-colors ${
                        strength.score >= level ? strength.color : 'bg-paper-line'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-coal-mute">
                  Password strength:{' '}
                  <span className="font-medium text-coal">{strength.label}</span>
                </p>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="register-confirm-password" className="field-label">
              Confirm password
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-coal-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                disabled={loading}
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="field-input pl-10 pr-10 w-full disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                disabled={loading}
                aria-label={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-coal-mute hover:text-coal hover:bg-ink-50 transition-colors"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Live Match Indicator */}
            {passwordsMatch && (
              <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Passwords match
              </p>
            )}
            {passwordsMismatch && (
              <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-red-600">
                <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                Passwords do not match
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full inline-flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                Create account
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <p className="text-xs text-coal-mute text-center mt-6">
          Already have an account?{' '}
          <Link
            to="/login"
            state={location.state}
            className="text-ink-700 font-semibold hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;