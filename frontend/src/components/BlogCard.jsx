// BlogCard Component - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React from 'react';
import { Link } from 'react-router-dom';
import { Clock3 } from 'lucide-react';
import { formatDate, getExcerpt, getReadingTime } from '../utils/blogUtils';

const BlogCard = ({ blog, isOwner, onEdit, onDelete, onTagClick }) => {
  const date = formatDate(blog.createdAt);
  const preview = getExcerpt(blog.content, 130);
  const minutes = getReadingTime(blog.content);
  const isDraft = blog.status === 'draft';

  return (
    <article className="surface-card p-5 flex flex-col justify-between hover:-translate-y-0.5 hover:shadow-soft transition-all duration-200 animate-fade-up">
      <div>
        <div className="flex justify-between items-center gap-3 text-xs text-coal-mute mb-3">
          <Link
            to={blog.author?._id ? `/authors/${blog.author._id}` : '#'}
            className="font-semibold text-ink-700 hover:text-ink-800"
          >
            {blog.author?.name || 'Anonymous'}
          </Link>
          <span>{date}</span>
        </div>

        <div className="flex items-start gap-2 mb-2">
          <h2 className="font-display text-xl font-semibold text-coal leading-snug flex-1">
            <Link to={`/blogs/${blog._id}`} className="hover:text-ink-700 transition-colors">
              {blog.title}
            </Link>
          </h2>
          {isDraft && (
            <span className="text-[10px] uppercase tracking-wide font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-lg">
              Draft
            </span>
          )}
        </div>

        <p className="text-coal-soft text-sm leading-relaxed mb-3">{preview}</p>

        {Array.isArray(blog.tags) && blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {blog.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onTagClick?.(tag)}
                className="text-[11px] px-2 py-0.5 rounded-lg bg-ink-50 text-ink-700 border border-ink-100 hover:bg-ink-100"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-paper-line mt-auto">
        <div className="flex items-center gap-3">
          <Link
            to={`/blogs/${blog._id}`}
            className="text-sm font-semibold text-ink-700 hover:text-ink-800"
          >
            Read article →
          </Link>
          <span className="inline-flex items-center gap-1 text-xs text-coal-mute">
            <Clock3 className="w-3.5 h-3.5" />
            {minutes} min
          </span>
        </div>

        {isOwner && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(blog._id)}
              className="text-xs font-medium bg-ink-50 hover:bg-ink-100 text-ink-800 px-2.5 py-1 rounded-lg"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(blog)}
              className="text-xs font-medium bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1 rounded-lg"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
};

export default BlogCard;
