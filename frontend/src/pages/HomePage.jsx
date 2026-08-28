// Home Page - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  X,
  PenLine,
  UserPlus,
  ArrowUpDown,
  RotateCcw,
  Tag,
} from 'lucide-react';
import { getAllBlogs } from '../services/blogService';
import { useAuth } from '../context/AuthContext';
import BlogCard from '../components/BlogCard';
import EmptyState from '../components/EmptyState';
import AlertMessage from '../components/AlertMessage';

// Matches the 3-column BlogCard grid to prevent layout shift while loading
const BlogGridSkeleton = () => (
  <div
    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
    aria-label="Loading articles"
    role="status"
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
          <div className="h-4 w-24 rounded bg-coal/10" />
          <div className="h-4 w-16 rounded bg-coal/10" />
        </div>
      </div>
    ))}
  </div>
);

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [blogs, setBlogs] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const activeTag = searchParams.get('tag') || '';
  const sort = searchParams.get('sort') || 'newest';

  const hasActiveFilters = Boolean(
    query.trim() || activeTag || sort !== 'newest'
  );

  // Sync URL params cleanly without wiping other active params
  const updateParams = useCallback(
    (updates) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(updates).forEach(([key, value]) => {
            if (value && !(key === 'sort' && value === 'newest')) {
              next.set(key, value);
            } else {
              next.delete(key);
            }
          });
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const handleTagChange = useCallback(
    (tag) => {
      const nextTag = tag === activeTag ? '' : tag;
      updateParams({ tag: nextTag });
    },
    [activeTag, updateParams]
  );

  const handleSortChange = (e) => {
    updateParams({ sort: e.target.value });
  };

  const handleResetFilters = () => {
    setQuery('');
    setSearchParams({}, { replace: true });
  };

  // Fetch blogs with debounce + stale-response protection
  useEffect(() => {
    let isCancelled = false;

    const fetchBlogs = async () => {
      try {
        setLoading(true);
        setError('');

        const trimmedQuery = query.trim();
        updateParams({ q: trimmedQuery });

        const data = await getAllBlogs({
          q: trimmedQuery || undefined,
          tag: activeTag || undefined,
          sort,
        });

        if (!isCancelled && data.success) {
          setBlogs(data.blogs || []);
          setTags(data.tags || []);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.response?.data?.message || 'Failed to load blogs');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchBlogs, query ? 300 : 0);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [query, activeTag, sort, retryCount, updateParams]);

  return (
    <div className="page-shell">
      {/* Header */}
      <section className="pb-8 mb-8 border-b border-paper-line animate-fade-up">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-coal leading-[1.15] tracking-tight">
              Recent articles
            </h1>
            <p className="text-coal-soft mt-2.5 text-sm sm:text-base leading-relaxed">
              {isAuthenticated
                ? 'Browse published posts, filter by topic, or manage your drafts.'
                : 'Read published posts, filter by topic, or create an account to write.'}
            </p>
          </div>

          <Link
            to={isAuthenticated ? '/create' : '/register'}
            className="btn-primary self-start lg:self-end inline-flex items-center gap-2 shrink-0"
          >
            {isAuthenticated ? (
              <>
                <PenLine className="w-4 h-4" />
                Write a Blog
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                Create Account
              </>
            )}
          </Link>
        </div>
      </section>

      {/* Search, Sort & Tag Filter Toolbar */}
      <section
        aria-label="Filter articles"
        className="rounded-2xl border border-paper-line bg-white/80 backdrop-blur-sm p-3.5 sm:p-4 mb-6 shadow-sm space-y-3.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Search Input with Clear Button */}
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-coal-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, content, or tag..."
              aria-label="Search blogs"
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

          {/* Sort Select */}
          <div className="relative sm:w-48">
            <ArrowUpDown
              className="w-4 h-4 text-coal-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              value={sort}
              onChange={handleSortChange}
              aria-label="Sort blogs"
              className="field-input pl-10 w-full cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>

        {/* Tag Pills */}
        {tags.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-coal-mute mr-1 shrink-0">
              <Tag className="w-3.5 h-3.5" aria-hidden="true" />
              Topics:
            </span>

            <button
              type="button"
              onClick={() => handleTagChange('')}
              aria-pressed={!activeTag}
              className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors shrink-0 ${
                !activeTag
                  ? 'bg-ink-700 text-white border-ink-700'
                  : 'bg-white text-coal-soft border-paper-line hover:border-ink-600/40 hover:bg-ink-50'
              }`}
            >
              All
            </button>

            {tags.map((tag) => {
              const isSelected = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagChange(tag)}
                  aria-pressed={isSelected}
                  className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors shrink-0 ${
                    isSelected
                      ? 'bg-ink-700 text-white border-ink-700'
                      : 'bg-white text-coal-soft border-paper-line hover:border-ink-600/40 hover:bg-ink-50'
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Results Status Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 mb-5 text-sm text-coal-mute"
        aria-live="polite"
      >
        <p>
          {loading ? (
            'Updating articles...'
          ) : (
            <>
              Showing <span className="font-medium text-coal">{blogs.length}</span>{' '}
              article{blogs.length === 1 ? '' : 's'}
              {activeTag && (
                <>
                  {' '}
                  in <span className="font-medium text-ink-600">#{activeTag}</span>
                </>
              )}
              {query.trim() && (
                <>
                  {' '}
                  for <span className="font-medium text-coal">"{query.trim()}"</span>
                </>
              )}
            </>
          )}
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

      {/* Error Banner with Retry */}
      {error && (
        <div className="mb-6 space-y-2">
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

      {/* Main Content Grid */}
      {loading ? (
        <BlogGridSkeleton />
      ) : blogs.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            title={hasActiveFilters ? 'No matching articles' : 'No blogs yet'}
            description={
              hasActiveFilters
                ? 'No posts matched your current search or tag filter.'
                : 'Be the first voice on Inkwell. Publish a thoughtful first post.'
            }
            actionText={isAuthenticated ? 'Write Blog' : 'Register to Write'}
            actionLink={isAuthenticated ? '/create' : '/register'}
          />
          {hasActiveFilters && (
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
          {blogs.map((blog) => (
            <BlogCard
              key={blog._id}
              blog={blog}
              onTagClick={handleTagChange}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;