// LoadingSpinner Component - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React from 'react';

const LoadingSpinner = ({ text = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="w-9 h-9 border-[3px] border-ink-700 border-t-transparent rounded-full animate-spin" />
      <p className="mt-3 text-sm text-coal-mute">{text}</p>
    </div>
  );
};

export default LoadingSpinner;
