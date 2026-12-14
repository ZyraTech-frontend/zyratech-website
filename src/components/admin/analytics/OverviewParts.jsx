import React from 'react';

/** One figure: label, value and an optional note underneath. */
export const Figure = ({ icon: Icon, label, value, note }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-4">
    <div className="flex items-center gap-2 text-gray-500 text-xs font-medium uppercase tracking-wide">
      {Icon && <Icon size={14} className="text-[#004fa2]" />}
      {label}
    </div>
    <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
    {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
  </div>
);

/** A titled panel with label/value rows. */
export const Breakdown = ({ title, icon: Icon, rows }) => (
  <section className="bg-white rounded-xl border border-gray-200 p-4">
    <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-3">
      {Icon && <Icon size={16} className="text-[#004fa2]" />}
      {title}
    </h2>
    <dl className="divide-y divide-gray-100">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-center justify-between py-2 text-sm">
          <dt className="text-gray-600">{label}</dt>
          <dd className="font-semibold text-gray-900">{value}</dd>
        </div>
      ))}
    </dl>
  </section>
);
