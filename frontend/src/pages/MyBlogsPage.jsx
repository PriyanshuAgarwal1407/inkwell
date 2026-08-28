// My Blogs Page - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  PenLine,
  Search,
  X,
  ArrowUpDown,
  RotateCcw,
  Layers,
  BookOpen,
  FileText,
} from 'lucide-react';
import { getMyBlogs, deleteBlog } from '../services/blogService';
import BlogCard from '../components/BlogCard';
import EmptyState from '../components/EmptyState';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';

const VALID_FILTERS = ['all', 'published', 'draft'];

const MyBlogsSkeleton = () => (
  <div
    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
    role="status"
    aria-label="Loading your blogs"
  >
    {Array.from({ length: 6 }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-2xl border border-paper-line bg-white p-5 flex flex-col gap-4 animate-pulse"
      >
        <div className="h-40 w-full rounded-xl bg-coal/10" />
        <div className="flex gap-2">
          <div className="h-5 w-16 rounded-full bg-coal/10" />
          <div className="h-5 w-14 rounded-full bg-coal/10" />
        </div>
        <div className="space-y-2">
          <div className="h-5 w-4/5 rounded bg-coal/10" />
          <div className="h-4 w-full rounded bg-coal/10" />
          <div className="h-4 w-2/3 rounded bg-coal/10" />
        </div>
        <div className="mt-auto pt-3 border-t border-paper-line flex items-center justify-between">
          <div className="h-8 w-16 rounded-lg bg-coal/10" />
          <div className="h-8 w-16 rounded-lg bg-coal/10" />
        </div>
      </div>
    ))}
  </div>
);

const MyBlogsPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get('status') || 'all';
  const filter = VALID_FILTERS.includes(rawStatus) ? rawStatus : 'all';

  const [blogs, setBlogs] = useState([]);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [blogToDelete, setBlogToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch all user blogs once so tab switching, counts, and search are instant
  useEffect(() => {
    let isCancelled = false;

    const fetchMyBlogs = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getMyBlogs();
        if (!isCancelled && data.success) {
          setBlogs(data.blogs || []);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.response?.data?.message || 'Failed to load your blogs.');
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
  }, [retryCount]);

  // Auto-dismiss success toast after 4 seconds
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(''), 4000);
    return () => clearTimeout(timer);
  }, [success]);

  const counts = useMemo(() => {
    const published = blogs.filter((b) => b.status !== 'draft').length;
    const draft = blogs.filter((b) => b.status === 'draft').length;
    return { all: blogs.length, published, draft };
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const list = blogs.filter((blog) => {
      if (filter === 'published' && blog.status === 'draft') return false;
      if (filter === 'draft' && blog.status !== 'draft') return false;

      if (!normalizedQuery) return true;

      const titleMatch = (blog.title || '').toLowerCase().includes(normalizedQuery);
      const tagMatch = Array.isArray(blog.tags)
        ? blog.tags.some((t) => t.toLowerCase().includes(normalizedQuery))
        : false;

      return titleMatch || tagMatch;
    });

    return [...list].sort((a, b) => {
      if (sort === 'title') {
        return (a.title || '').localeCompare(b.title || '');
      }
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return sort === 'oldest' ? dateA - dateB : dateB - dateA;
    });
  }, [blogs, filter, query, sort]);

  const hasActiveFilters = Boolean(
    filter !== 'all' || query.trim() || sort !== 'newest'
  );

  const handleFilterChange = useCallback(
    (nextFilter) => {
      setSearchParams(
        nextFilter === 'all' ? {} : { status: nextFilter },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const handleResetFilters = () => {
    setQuery('');
    setSort('newest');
    setSearchParams({}, { replace: true });
  };

  const handleEdit = useCallback((id) => navigate(`/edit/${id}`), [navigate]);
  const handleDeleteClick = useCallback((blog) => setBlogToDelete(blog), []);

  const handleConfirmDelete = async () => {
    if (!blogToDelete) return;

    try {
      setDeleting(true);
      setError('');
      await deleteBlog(blogToDelete._id);
      setBlogs((prev) => prev.filter((b) => b._id !== blogToDelete._id));
      setSuccess(`Deleted "${blogToDelete.title}".`);
      setBlogToDelete(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete blog.');
      setBlogToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const tabs = [
    { id: 'all', label: 'All', count: counts.all, icon: Layers },
    { id: 'published', label: 'Published', count: counts.published, icon: BookOpen },
    { id: 'draft', label: 'Drafts', count: counts.draft, icon: FileText },
  ];

  const getEmptyStateCopy = () => {
    if (blogs.length === 0) {
      return {
        title: 'You haven’t written any blogs yet',
        description:
          'Start your first draft or publish an article to share your ideas on Inkwell.',
      };
    }
    if (query.trim()) {
      return {
        title: 'No matching articles',
        description: `No posts matched "${query.trim()}" in this view. Try another term or clear filters.`,
      };
    }
    if (filter === 'draft') {
      return {
        title: 'No saved drafts',
        description:
          'Your unfinished posts will appear here when you save a blog as a draft.',
      };
    }
    return {
      title: 'No published articles yet',
      description: 'Publish one of your drafts or write a new post to see it here.',
    };
  };

  const emptyCopy = getEmptyStateCopy();

  return (
    <div className="page-shell">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 pb-6 border-b border-paper-line mb-6 animate-fade-up">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-ink-600 mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-ink-600" />
            Author Dashboard
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-coal tracking-tight">
            My Blogs
          </h1>
          <p className="text-sm text-coal-mute mt-2">
            {loading
              ? 'Loading your articles...'
              : `${counts.published} published · ${counts.draft} draft${counts.draft === 1 ? '' : 's'}`}
          </p>
        </div>

        <Link
          to="/create"
          className="btn-primary self-start sm:self-end inline-flex items-center gap-2 shrink-0"
        >
          <PenLine className="w-4 h-4" aria-hidden="true" />
          Write a Blog
        </Link>
      </section>

      {/* Filter, Search & Sort Toolbar */}
      <section
        aria-label="Filter your blogs"
        className="rounded-2xl border border-paper-line bg-white/80 backdrop-blur-sm p-3.5 sm:p-4 mb-6 shadow-sm space-y-3.5"
      >
        {/* Status Tabs with Live Counts */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter by status"
        >
          {tabs.map(({ id, label, count, icon: Icon }) => {
            const isActive = filter === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleFilterChange(id)}
                className={`inline-flex items-center gap-2 text-xs font-medium px-3.5 py-2 rounded-full border transition-colors ${
                  isActive
                    ? 'bg-ink-700 text-white border-ink-700 shadow-xs'
                    : 'bg-white text-coal-soft border-paper-line hover:border-ink-600/40 hover:bg-ink-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{label}</span>
                <span
                  className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-ink-50 text-coal-mute'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Sort Row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-coal-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your posts by title or tag..."
              aria-label="Search your blogs"
              className="field-input pl-10 pr-9 w-full"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-coal-mute hover:text-coal hover:bg-ink-50 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="relative sm:w-48">
            <ArrowUpDown
              className="w-4 h-4 text-coal-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort your blogs"
              className="field-input pl-10 w-full cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>
      </section>

      {/* Results Status Bar */}
      {!loading && blogs.length > 0 && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 mb-5 text-sm text-coal-mute"
          aria-live="polite"
        >
          <p>
            Showing <span className="font-medium text-coal">{filteredBlogs.length}</span> of{' '}
            <span className="font-medium text-coal">{blogs.length}</span> article
            {blogs.length === 1 ? '' : 's'}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-600 hover:text-ink-700 hover:underline transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset filters
            </button>
          )}
        </div>
      )}

      {/* Alerts */}
      {error && (
        <div className="mb-5 space-y-2">
          <AlertMessage message={error} onDismiss={() => setError('')} />
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-600 hover:underline"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Try again
          </button>
        </div>
      )}

      {success && (
        <div className="mb-5">
          <AlertMessage
            type="success"
            message={success}
            onDismiss={() => setSuccess('')}
          />
        </div>
      )}

      {/* Blog Grid */}
      {loading ? (
        <MyBlogsSkeleton />
      ) : filteredBlogs.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            title={emptyCopy.title}
            description={emptyCopy.description}
            actionText="Write a Blog"
            actionLink="/create"
          />
          {hasActiveFilters && blogs.length > 0 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-paper-line bg-white text-coal hover:bg-ink-50 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Clear all filters
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBlogs.map((blog) => (
            <BlogCard
              key={blog._id}
              blog={blog}
              isOwner
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(blogToDelete)}
        title="Delete Blog"
        message={`Delete “${blogToDelete?.title}”? This action cannot be undone.`}
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) setBlogToDelete(null);
        }}
      />
    </div>
  );
};

export default MyBlogsPage;