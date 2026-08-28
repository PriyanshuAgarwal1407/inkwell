// Author Page - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAuthorProfile } from '../services/blogService';
import BlogCard from '../components/BlogCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';
import EmptyState from '../components/EmptyState';
import { formatLongDate } from '../utils/blogUtils';

const AuthorPage = () => {
  const { id } = useParams();
  const [author, setAuthor] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getAuthorProfile(id);
        if (data.success) {
          setAuthor(data.author);
          setBlogs(data.blogs || []);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Author not found');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <LoadingSpinner text="Loading author..." />;

  if (error || !author) {
    return (
      <div className="page-shell">
        <AlertMessage message={error || 'Author not found'} />
        <Link to="/" className="inline-block mt-4 text-sm text-ink-700 font-medium">
          ← Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <section className="surface-card p-6 sm:p-8 mb-8 animate-fade-up">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-ink-700 text-white flex items-center justify-center text-2xl font-display font-semibold">
            {author.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-600 mb-2">
              Author
            </p>
            <h1 className="font-display text-3xl font-semibold text-coal">{author.name}</h1>
            <p className="text-sm text-coal-mute mt-2">
              Writing since {formatLongDate(author.createdAt)} · {blogs.length} published
              article{blogs.length === 1 ? '' : 's'}
            </p>
            {author.bio ? (
              <p className="text-sm text-coal-soft mt-3 leading-relaxed max-w-2xl">{author.bio}</p>
            ) : (
              <p className="text-sm text-coal-mute mt-3">This author has not added a bio yet.</p>
            )}
          </div>
        </div>
      </section>

      {blogs.length === 0 ? (
        <EmptyState
          title="No published blogs yet"
          description="This author has not published any public posts."
          actionText="Back to Home"
          actionLink="/"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {blogs.map((blog) => (
            <BlogCard key={blog._id} blog={blog} />
          ))}
        </div>
      )}
    </div>
  );
};

export default AuthorPage;
