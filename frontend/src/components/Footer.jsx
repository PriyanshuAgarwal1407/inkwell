// Footer Component - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="mt-auto border-t border-paper-line bg-white/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="font-display text-lg text-coal">Inkwell</p>
          <p className="text-sm text-coal-mute mt-1">
            Personal &amp; community publishing platform.
          </p>
        </div>
        <div className="text-sm text-coal-soft">
          <p>
            Built by <span className="font-medium text-coal">Priyanshu Agarwal</span>
          </p>
          <Link to="/" className="inline-block mt-1.5 text-ink-700 hover:text-ink-800 font-medium">
            Back to Home
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
