// AlertMessage Component - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React from 'react';

const AlertMessage = ({ type = 'error', message, onDismiss }) => {
  if (!message) return null;

  const styles =
    type === 'success'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : type === 'info'
        ? 'bg-ink-50 text-ink-800 border-ink-200'
        : 'bg-red-50 text-red-700 border-red-200';

  return (
    <div className={`p-3.5 rounded-xl border text-sm flex justify-between items-start gap-3 animate-fade-in ${styles}`}>
      <span className="leading-relaxed">{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-bold opacity-70 hover:opacity-100"
          aria-label="Dismiss"
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default AlertMessage;
