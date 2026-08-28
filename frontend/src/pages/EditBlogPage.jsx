// Edit Blog Page - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getBlogById, updateBlog } from '../services/blogService';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';
import { getReadingTime, isBlogOwner } from '../utils/blogUtils';

const EditBlogPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState('published');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError('');
        setUnauthorized(false);
        const data = await getBlogById(id);
        if (data.success && data.blog) {
          const blog = data.blog;

          if (!isBlogOwner(blog, user)) {
            setUnauthorized(true);
            setError('You can only edit blogs that you created.');
            return;
          }

          setTitle(blog.title);
          setContent(blog.content);
          setTags((blog.tags || []).join(', '));
          setStatus(blog.status || 'published');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load blog');
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id, user]);

  const readingTime = useMemo(() => getReadingTime(content), [content]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      setError('Please fill in both title and content');
      return;
    }

    try {
      setSaving(true);
      setError('');

      await updateBlog(id, {
        title: title.trim(),
        content: content.trim(),
        tags,
        status,
      });

      navigate(`/blogs/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update blog');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading blog for editing..." />;

  if (unauthorized) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link to="/" className="text-sm font-medium text-coal-soft hover:text-coal mb-4 inline-block">
          ← Back to Blogs
        </Link>
        <AlertMessage message={error || 'You are not authorized to edit this blog'} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <Link
        to={`/blogs/${id}`}
        className="text-sm font-medium text-coal-soft hover:text-coal mb-4 inline-block"
      >
        ← Cancel
      </Link>

      <div className="surface-card p-6 sm:p-8 animate-fade-up">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-semibold text-coal">Edit your blog</h1>
          <p className="text-sm text-coal-mute mt-2">
            Update content, tags, or publish/unpublish. Ownership is verified on the backend.
          </p>
        </div>

        {error && (
          <div className="mb-4">
            <AlertMessage message={error} onDismiss={() => setError('')} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="field-label">Title</label>
            <input
              type="text"
              required
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="field-input"
            />
          </div>

          <div>
            <label className="field-label">Tags</label>
            <input
              type="text"
              placeholder="mern, auth, internship"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="field-input"
            />
          </div>

          <div>
            <label className="field-label">Status</label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 text-sm text-coal-soft">
                <input
                  type="radio"
                  name="status"
                  value="published"
                  checked={status === 'published'}
                  onChange={() => setStatus('published')}
                />
                Published
              </label>
              <label className="flex items-center gap-2 text-sm text-coal-soft">
                <input
                  type="radio"
                  name="status"
                  value="draft"
                  checked={status === 'draft'}
                  onChange={() => setStatus('draft')}
                />
                Draft
              </label>
            </div>
          </div>

          <div>
            <label className="field-label">Content</label>
            <textarea
              required
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="field-input leading-relaxed min-h-[280px]"
            />
            <p className="text-xs text-coal-mute mt-1.5">~{readingTime} min read after save</p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link to={`/blogs/${id}`} className="btn-secondary">
              Cancel
            </Link>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBlogPage;
