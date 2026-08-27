// NotFoundPage Component - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-12 animate-fade-up">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-600 mb-3">404</p>
      <h1 className="font-display text-4xl font-semibold text-coal mb-3">Page not found</h1>
      <p className="text-sm text-coal-mute mb-7 max-w-sm">
        The page you are looking for does not exist, or the blog may have been deleted.
      </p>
      <div className="flex gap-3">
        <Link to="/" className="btn-primary">
          Back to Home
        </Link>
        <Link to="/create" className="btn-secondary">
          Write Blog
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
