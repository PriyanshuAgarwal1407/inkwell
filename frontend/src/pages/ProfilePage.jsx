// Profile Page - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Calendar,
  ExternalLink,
  BookOpen,
  FileText,
  Clock,
  AlignLeft,
  PenLine,
  FolderOpen,
  Save,
  RotateCcw,
  Loader2,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMyBlogs } from '../services/blogService';
import AlertMessage from '../components/AlertMessage';
import { formatLongDate, getReadingTime } from '../utils/blogUtils';

const MAX_BIO_LENGTH = 280;

const ProfileSkeleton = () => (
  <div
    className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-pulse"
    role="status"
    aria-label="Loading profile"
  >
    <div className="surface-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-coal/10 shrink-0" />
        <div className="space-y-2.5">
          <div className="h-6 w-44 rounded bg-coal/10" />
          <div className="h-4 w-56 rounded bg-coal/10" />
          <div className="h-3.5 w-36 rounded bg-coal/10" />
        </div>
      </div>
      <div className="flex gap-2.5">
        <div className="h-10 w-28 rounded-lg bg-coal/10" />
        <div className="h-10 w-32 rounded-lg bg-coal/10" />
      </div>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="surface-card p-4 space-y-2">
          <div className="h-3.5 w-16 rounded bg-coal/10" />
          <div className="h-6 w-12 rounded bg-coal/10" />
        </div>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 surface-card p-6 space-y-4">
        <div className="h-5 w-32 rounded bg-coal/10" />
        <div className="h-10 w-full rounded bg-coal/10" />
        <div className="h-24 w-full rounded bg-coal/10" />
        <div className="h-10 w-32 rounded bg-coal/10" />
      </div>
      <div className="lg:col-span-2 surface-card p-6 space-y-3">
        <div className="h-5 w-28 rounded bg-coal/10" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-16 w-full rounded-xl bg-coal/10" />
        ))}
      </div>
    </div>
  </div>
);

const getInitials = (fullName = '') => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
};

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [blogsError, setBlogsError] = useState('');

  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setName(user?.name || '');
    setBio(user?.bio || '');
  }, [user]);

  useEffect(() => {
    let isCancelled = false;

    const fetchMyBlogs = async () => {
      try {
        setBlogsError('');
        const data = await getMyBlogs();
        if (!isCancelled && data.success) {
          setBlogs(data.blogs || []);
        }
      } catch (err) {
        if (!isCancelled) {
          setBlogsError(err.response?.data?.message || 'Could not load your recent articles.');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    fetchMyBlogs();
    return () => {
      isCancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const publishedCount = blogs.filter((b) => b.status !== 'draft').length;
    const draftCount = blogs.filter((b) => b.status === 'draft').length;
    const totalWords = blogs.reduce((sum, blog) => {
      const content = (blog.content || '').trim();
      return sum + (content ? content.split(/\s+/).length : 0);
    }, 0);
    const totalMinutes = blogs.reduce(
      (sum, blog) => sum + getReadingTime(blog.content || ''),
      0
    );

    return { publishedCount, draftCount, totalWords, totalMinutes };
  }, [blogs]);

  const isDirty =
    name.trim() !== (user?.name || '').trim() ||
    bio.trim() !== (user?.bio || '').trim();

  const handleReset = () => {
    setName(user?.name || '');
    setBio(user?.bio || '');
    setError('');
    setSuccess('');
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedBio = bio.trim();

    if (trimmedName.length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');
      await updateProfile({ name: trimmedName, bio: trimmedBio });
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <ProfileSkeleton />;

  const statCards = [
    {
      label: 'Published',
      value: stats.publishedCount,
      icon: BookOpen,
    },
    {
      label: 'Drafts',
      value: stats.draftCount,
      icon: FileText,
    },
    {
      label: 'Words written',
      value: stats.totalWords.toLocaleString(),
      icon: AlignLeft,
    },
    {
      label: 'Reading volume',
      value: `${stats.totalMinutes} min`,
      icon: Clock,
    },
  ];

  const remainingChars = MAX_BIO_LENGTH - bio.length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-up">
      {/* Profile Header Card */}
      <section className="surface-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-ink-700 text-white flex items-center justify-center text-xl font-display font-semibold shrink-0 shadow-sm">
              {getInitials(user?.name)}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-coal tracking-tight truncate">
                  {user?.name}
                </h1>
                {user?._id && (
                  <Link
                    to={`/authors/${user._id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-ink-700 bg-ink-50 hover:bg-ink-100 px-2.5 py-1 rounded-full transition-colors"
                  >
                    Public page
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </Link>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-coal-mute">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {user?.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Member since {user?.createdAt ? formatLongDate(user.createdAt) : 'recently'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/my-blogs"
              className="btn-secondary inline-flex items-center gap-2"
            >
              <FolderOpen className="w-4 h-4" aria-hidden="true" />
              My Blogs
            </Link>
            <Link
              to="/create"
              className="btn-primary inline-flex items-center gap-2"
            >
              <PenLine className="w-4 h-4" aria-hidden="true" />
              Write Blog
            </Link>
          </div>
        </div>
      </section>

      {/* Writing Stats */}
      <section aria-label="Writing statistics" className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {statCards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="surface-card p-4 sm:p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between text-ink-600 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-coal-mute">
                {label}
              </span>
              <Icon className="w-4 h-4 text-ink-600/80" aria-hidden="true" />
            </div>
            <p className="font-display text-xl sm:text-2xl font-semibold text-coal">
              {value}
            </p>
          </div>
        ))}
      </section>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Edit Profile Form */}
        <section className="lg:col-span-3 surface-card p-6 sm:p-7">
          <div className="mb-5">
            <h2 className="font-display text-lg font-semibold text-coal">
              Profile details
            </h2>
            <p className="text-xs text-coal-mute mt-1">
              This information appears on your published articles and public author page.
            </p>
          </div>

          {error && (
            <div className="mb-4">
              <AlertMessage message={error} onDismiss={() => setError('')} />
            </div>
          )}
          {success && (
            <div className="mb-4">
              <AlertMessage
                type="success"
                message={success}
                onDismiss={() => setSuccess('')}
              />
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4" noValidate>
            <div>
              <label htmlFor="profile-name" className="field-label">
                Display name
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-coal-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="profile-name"
                  type="text"
                  required
                  disabled={saving}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                    if (success) setSuccess('');
                  }}
                  placeholder="Your display name"
                  className="field-input pl-10 w-full disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="profile-bio" className="field-label mb-0">
                  Bio
                </label>
                <span
                  className={`text-[11px] font-medium ${
                    remainingChars <= 30 ? 'text-amber-600' : 'text-coal-mute'
                  }`}
                >
                  {bio.length}/{MAX_BIO_LENGTH}
                </span>
              </div>
              <textarea
                id="profile-bio"
                rows={4}
                maxLength={MAX_BIO_LENGTH}
                disabled={saving}
                value={bio}
                onChange={(e) => {
                  setBio(e.target.value);
                  if (error) setError('');
                  if (success) setSuccess('');
                }}
                placeholder="Write a short introduction about what you build, learn, or write about..."
                className="field-input w-full resize-none disabled:opacity-60"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={saving || !isDirty}
                className="btn-primary inline-flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save changes
                  </>
                )}
              </button>

              {isDirty && !saving && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-coal-soft hover:text-coal rounded-lg border border-paper-line hover:bg-ink-50 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Discard
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Recent Posts Sidebar */}
        <section className="lg:col-span-2 surface-card p-6 sm:p-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-coal">
              Recent posts
            </h2>
            {blogs.length > 0 && (
              <Link
                to="/my-blogs"
                className="text-xs font-semibold text-ink-700 hover:underline"
              >
                View all ({blogs.length})
              </Link>
            )}
          </div>

          {blogsError ? (
            <AlertMessage message={blogsError} onDismiss={() => setBlogsError('')} />
          ) : blogs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-paper-line bg-ink-50/40 p-6 text-center">
              <p className="text-sm font-medium text-coal">No posts yet</p>
              <p className="text-xs text-coal-mute mt-1 mb-4">
                Start your first draft or publish an article on Inkwell.
              </p>
              <Link
                to="/create"
                className="btn-primary inline-flex items-center gap-1.5 text-xs"
              >
                <PenLine className="w-3.5 h-3.5" />
                Write your first post
              </Link>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {blogs.slice(0, 5).map((blog) => {
                const isDraft = blog.status === 'draft';
                return (
                  <li key={blog._id}>
                    <Link
                      to={isDraft ? `/edit/${blog._id}` : `/blogs/${blog._id}`}
                      className="group block rounded-xl border border-paper-line px-3.5 py-3 hover:border-ink-600/30 hover:bg-ink-50/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-coal group-hover:text-ink-700 line-clamp-1 transition-colors">
                          {blog.title}
                        </p>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-coal-mute group-hover:text-ink-700 shrink-0 mt-0.5 transition-colors"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2">
                        <p className="text-[11px] text-coal-mute">
                          {formatLongDate(blog.createdAt)} · {getReadingTime(blog.content || '')} min read
                        </p>
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            isDraft
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {isDraft ? 'Draft' : 'Published'}
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProfilePage;