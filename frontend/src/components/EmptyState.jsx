// EmptyState Component - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React from 'react';
import { Link } from 'react-router-dom';
import { PenLine } from 'lucide-react';

const EmptyState = ({
  title = 'No blogs found',
  description,
  actionText = 'Write a Blog',
  actionLink = '/create',
}) => {
  return (
    <div className="text-center py-14 px-6 surface-card my-6 animate-fade-up">
      <div className="mx-auto mb-4 w-12 h-12 rounded-2xl bg-ink-50 text-ink-700 flex items-center justify-center">
        <PenLine className="w-5 h-5" />
      </div>
      <h3 className="font-display text-xl font-semibold text-coal mb-2">{title}</h3>
      {description && <p className="text-sm text-coal-mute mb-5 max-w-md mx-auto">{description}</p>}
      <Link to={actionLink} className="btn-primary">
        {actionText}
      </Link>
    </div>
  );
};

export default EmptyState;
