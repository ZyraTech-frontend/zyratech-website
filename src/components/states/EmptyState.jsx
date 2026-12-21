import React from 'react';

/**
 * Five states — Empty. Bare on the page (never inside a card): one short sentence and at most one action.
 *   <EmptyState message="No benefits yet." actionLabel="Add benefit" onAction={add} />
 */
const EmptyState = ({ message, actionLabel, onAction, icon: Icon, className = '' }) => (
  <div className={`flex flex-col items-center justify-center text-center py-16 px-4 ${className}`}>
    {Icon && <Icon className="text-gray-300 mb-3" size={36} aria-hidden="true" />}
    <p className="text-gray-600">{message}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-4 inline-flex items-center gap-2 bg-[#004fa2] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#003d7a] transition-colors"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
