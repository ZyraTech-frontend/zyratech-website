import React from 'react';
import { AlertTriangle } from 'lucide-react';

// Shown on admin pages that are not connected to real data yet (C-064), so nobody mistakes the
// example numbers for real ones.
const SampleDataNotice = ({ children }) => (
  <div role="note" className="mb-4 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
    <AlertTriangle size={18} className="mt-0.5 shrink-0" />
    <div>
      <p className="font-semibold">Sample data: this page is not connected yet</p>
      <p className="mt-0.5">
        {children || 'The numbers below are examples, not real activity.'} Real visitor numbers are in{' '}
        <a href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer" className="underline font-semibold">Google Analytics</a>.
      </p>
    </div>
  </div>
);

export default SampleDataNotice;
