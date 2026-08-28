// Create Blog Page - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React, { useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createBlog } from '../services/blogService';
import AlertMessage from '../components/AlertMessage';
import { getReadingTime } from '../utils/blogUtils';

const CreateBlogPage = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState('published');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const readingTime = useMemo(() => getReadingTime(content), [content]);
  const wordCount = useMemo(
    () => content.trim().split(/\s+/).filter(Boolean).length,
    [content]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      setError('Please fill in both title and content');
      return;
    }

    if (title.trim().length < 5) {
      setError('Title should be at least 5 characters');
      return;
    }

    if (content.trim().length < 40) {
      setError('Content should be at least 40 characters for a proper blog post');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const res = await createBlog({
        title: title.trim(),
        content: content.trim(),
        tags,
        status,
      });

      setSuccess(status === 'draft' ? 'Draft saved' : 'Blog published successfully');

      if (res.success && res.blog) {
        setTimeout(() => navigate(`/blogs/${res.blog._id}`), 350);
      } else {
        navigate('/my-blogs');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create blog');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <Link to="/" className="text-sm font-medium text-coal-soft hover:text-coal mb-4 inline-block">
        ← Cancel
      </Link>

      <div className="surface-card p-6 sm:p-8 animate-fade-up">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-semibold text-coal">Write a new blog</h1>
          <p className="text-sm text-coal-mute mt-2">
            Add tags, save as draft, or publish immediately. Ownership is enforced on the backend.
          </p>
        </div>

        {error && (
          <div className="mb-4">
            <AlertMessage message={error} onDismiss={() => setError('')} />
          </div>
        )}
        {success && (
          <div className="mb-4">
            <AlertMessage type="success" message={success} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="field-label">Title</label>
            <input
              type="text"
              required
              maxLength={140}
              placeholder="A clear, specific title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="field-input"
            />
            <p className="text-xs text-coal-mute mt-1.5">{title.trim().length}/140 characters</p>
          </div>

          <div>
            <label className="field-label">Tags</label>
            <input
              type="text"
              placeholder="mern, auth, internship (comma separated, max 5)"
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
                Publish now
              </label>
              <label className="flex items-center gap-2 text-sm text-coal-soft">
                <input
                  type="radio"
                  name="status"
                  value="draft"
                  checked={status === 'draft'}
                  onChange={() => setStatus('draft')}
                />
                Save as draft
              </label>
            </div>
          </div>

          <div>
            <label className="field-label">Content</label>
            <textarea
              required
              rows={12}
              placeholder="Write your full blog post here. Use blank lines to separate paragraphs."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="field-input leading-relaxed min-h-[280px]"
            />
            <div className="flex justify-between text-xs text-coal-mute mt-1.5">
              <span>
                {wordCount} words · ~{readingTime} min read
              </span>
              <span>Minimum 40 characters</span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link to="/" className="btn-secondary">
              Cancel
            </Link>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving...' : status === 'draft' ? 'Save Draft' : 'Publish Blog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateBlogPage;
