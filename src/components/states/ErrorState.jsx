import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { describeError } from './errors';

/**
 * Five states — Error. Sits where the content would be, so the page title and buttons stay in place.
 * Plain words, what to do next, a short reference code and "Try again".
 */
const ErrorState = ({ error, onRetry, className = '' }) => {
  const info = describeError(error) || describeError(new Error('Unknown error'));
  return (
    <div role="alert" className={`flex flex-col items-center justify-center text-center py-14 px-4 ${className}`}>
      <AlertCircle className="text-red-500 mb-3" size={36} aria-hidden="true" />
      <p className="font-semibold text-gray-900">{info.title}</p>
      <p className="text-gray-600 mt-1 max-w-md">{info.message}</p>
      <p className="text-xs text-gray-400 mt-2">
        Reference: <span className="font-mono select-all">{info.code}</span>
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={() => onRetry()}
          className="mt-4 inline-flex items-center gap-2 border border-gray-300 bg-white text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          <RefreshCw size={16} aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
};

export default ErrorState;
