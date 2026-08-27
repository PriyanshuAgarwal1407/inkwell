// ConfirmModal Component - Inkwell Blog
// Developed by Priyanshu Agarwal (Roll No: 28240156)

import React from 'react';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-coal/40 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-soft border border-paper-line">
        <h3 className="font-display text-xl font-semibold text-coal mb-2">
          {title || 'Confirm Action'}
        </h3>
        <p className="text-sm text-coal-soft mb-6 leading-relaxed">
          {message || 'Are you sure?'}
        </p>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onCancel} disabled={isLoading} className="btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl disabled:opacity-50"
          >
            {isLoading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
