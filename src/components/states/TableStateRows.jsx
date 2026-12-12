import React from 'react';
import useDelayedLoading from './useDelayedLoading';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';
import { SkeletonBox } from './Skeleton';

/**
 * The five states for data shown as rows inside an existing <tbody> (keeps the table header on screen).
 * Renders skeleton rows, an error row or an empty row; render your data rows when it returns nothing:
 *   {rows.length > 0 && !loadError ? rows.map(...) : (
 *     <TableStateRows colSpan={6} loading={loading} error={loadError} onRetry={load} empty={{ message: 'No articles yet.' }} />
 *   )}
 */
const TableStateRows = ({ colSpan, loading, error, onRetry, empty, rows = 6 }) => {
  const showSkeleton = useDelayedLoading(!!loading);
  if (error) {
    return (
      <tr>
        <td colSpan={colSpan}>
          <ErrorState error={error} onRetry={onRetry} />
        </td>
      </tr>
    );
  }
  if (loading) {
    if (!showSkeleton) {
      return (
        <tr aria-busy="true">
          <td colSpan={colSpan} className="h-32" />
        </tr>
      );
    }
    return Array.from({ length: rows }).map((_, r) => (
      <tr key={`sk-${r}`} aria-hidden="true">
        {Array.from({ length: colSpan }).map((__, c) => (
          <td key={c} className="px-4 py-4">
            <SkeletonBox className={`h-4 ${c === 0 ? 'w-3/4' : 'w-1/2'}`} />
          </td>
        ))}
      </tr>
    ));
  }
  return (
    <tr>
      <td colSpan={colSpan}>
        {React.isValidElement(empty) ? empty : <EmptyState {...(empty || { message: 'Nothing here yet.' })} />}
      </td>
    </tr>
  );
};

export default TableStateRows;
