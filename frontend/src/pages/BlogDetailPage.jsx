// Blog Detail Page - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Clock3, Pencil, Trash2 } from 'lucide-react';
import { deleteBlog, getBlogById } from '../services/blogService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';
import BlogCard from '../components/BlogCard';
import {
  formatLongDate,
  getReadingTime,
  isBlogOwner,
  wasUpdated,
} from '../utils/blogUtils';

const BlogDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getBlogById(id);
        if (data.success && data.blog) {
          setBlog(data.blog);
          setRelated(data.related || []);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Blog not found');
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  const isOwner = isBlogOwner(blog, user);

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await deleteBlog(blog._id);
      setShowModal(false);
      navigate(isAuthenticated ? '/my-blogs' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete blog');
      setShowModal(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading article..." />;

  if (error || !blog) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-ink-700 hover:text-ink-800 mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Blogs
        </Link>
        <AlertMessage message={error || 'Blog not found'} />
      </div>
    );
  }

  const paragraphs = blog.content.split(/\n+/).filter((p) => p.trim());

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex justify-between items-center gap-3 mb-6 animate-fade-in">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-coal-soft hover:text-coal">
          <ArrowLeft className="w-4 h-4" />
          Back to Blogs
        </Link>

        {isOwner && (
          <div className="flex items-center gap-2">
            <Link to={`/edit/${blog._id}`} className="btn-secondary py-1.5 px-3 text-xs">
              <Pencil className="w-3.5 h-3.5" />
              Edit
            </Link>
            <button type="button" onClick={() => setShowModal(true)} className="btn-danger">
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>

      <article className="surface-card p-6 sm:p-9 animate-fade-up">
        {blog.status === 'draft' && (
          <div className="mb-4">
            <AlertMessage type="info" message="This is a private draft. Only you can see it." />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-coal-mute pb-5 border-b border-paper-line mb-6">
          <Link
            to={`/authors/${blog.author?._id}`}
            className="inline-flex items-center gap-2 hover:text-ink-700"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-ink-100 text-ink-800 font-semibold text-xs">
              {(blog.author?.name || 'A').charAt(0).toUpperCase()}
            </span>
            <span className="font-semibold text-coal">{blog.author?.name || 'Anonymous'}</span>
          </Link>
          <span>•</span>
          <span>Created {formatLongDate(blog.createdAt)}</span>
          {wasUpdated(blog) && (
            <>
              <span>•</span>
              <span>Updated {formatLongDate(blog.updatedAt)}</span>
            </>
          )}
          <span>•</span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="w-3.5 h-3.5" />
            {getReadingTime(blog.content)} min read
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-coal leading-tight mb-4">
          {blog.title}
        </h1>

        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {blog.tags.map((tag) => (
              <Link
                key={tag}
                to={`/?tag=${encodeURIComponent(tag)}`}
                className="text-xs px-2.5 py-1 rounded-lg bg-ink-50 text-ink-700 border border-ink-100"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        <div className="font-article article-body text-coal/90 leading-[1.85] text-[1.05rem] sm:text-lg">
          {paragraphs.map((paragraph, index) => (
            <p key={`${blog._id}-${index}`}>{paragraph}</p>
          ))}
        </div>
      </article>

      {related.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-2xl font-semibold text-coal mb-4">Related reading</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {related.map((item) => (
              <BlogCard key={item._id} blog={item} />
            ))}
          </div>
        </section>
      )}

      {!isAuthenticated && (
        <div className="mt-6 surface-card p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="font-medium text-coal">Want to publish your own articles?</p>
            <p className="text-sm text-coal-mute mt-1">Create an account to start writing.</p>
          </div>
          <Link to="/register" className="btn-primary self-start">
            Get Started
          </Link>
        </div>
      )}

      <ConfirmModal
        isOpen={showModal}
        title="Delete Blog"
        message="This permanently removes your blog post."
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setShowModal(false)}
      />
    </div>
  );
};

export default BlogDetailPage;
