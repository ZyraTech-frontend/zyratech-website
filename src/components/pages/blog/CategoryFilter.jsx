import React from 'react';

/** Category chips for the public blog (C-079). categories: [{ name, count }] */
const CategoryFilter = ({ categories, total, activeCategory, onCategoryChange }) => {
  const items = [{ name: 'all', label: 'All articles', count: total }, ...categories.map((c) => ({ ...c, label: c.name }))];
  return (
    <div role="group" aria-label="Filter by category" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
      {items.map((c) => {
        const on = activeCategory === c.name;
        return (
          <button
            key={c.name}
            type="button"
            aria-pressed={on}
            onClick={() => onCategoryChange(c.name)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40 ${
              on ? 'bg-[#004fa2] text-white' : 'bg-white text-gray-700 ring-1 ring-gray-200 hover:ring-[#004fa2]/40 hover:text-[#004fa2]'
            }`}
          >
            {c.label}
            <span className={`rounded-full px-1.5 text-xs tabular-nums ${on ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>{c.count}</span>
          </button>
        );
      })}
    </div>
  );
};

export default CategoryFilter;
