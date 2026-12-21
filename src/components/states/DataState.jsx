import React from 'react';
import useDelayedLoading from './useDelayedLoading';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';
import { isOfflineError } from './errors';

/**
 * The five states in one wrapper, for any area that shows fetched data:
 *   loading → skeleton (after a short delay, minimum time on screen)
 *   error   → ErrorState with "Try again" (but if data is already on screen and we're offline, keep showing it)
 *   empty   → EmptyState (bare, one sentence, one action)
 *   populated → children
 *   offline → handled globally by <OfflineBanner />; loaded content stays readable here
 *
 *   <DataState loading={loading} error={error} isEmpty={items.length === 0} onRetry={load}
 *              skeleton={<SkeletonCards />}
 *              empty={{ message: 'No benefits yet.', actionLabel: 'Add benefit', onAction: add }}>
 *     ...populated UI...
 *   </DataState>
 *
 * When the populated UI reads fields of the data (job.title), pass a function so it is only built
 * once the data exists:  <DataState ... isEmpty={!job}>{() => <h1>{job.title}</h1>}</DataState>
 */
const DataState = ({ loading, error, isEmpty, onRetry, skeleton, empty, children }) => {
  const showSkeleton = useDelayedLoading(loading && isEmpty);

  if (error && !(isOfflineError(error) && !isEmpty)) {
    return <ErrorState error={error} onRetry={onRetry} />;
  }
  if (isEmpty && (loading || showSkeleton)) {
    // During the short delay nothing is drawn, so fast responses never flash a skeleton.
    return showSkeleton ? skeleton : <div aria-busy="true" className="min-h-[8rem]" />;
  }
  if (isEmpty) {
    if (React.isValidElement(empty)) return empty;
    return <EmptyState {...(empty || { message: 'Nothing here yet.' })} />;
  }
  return <>{typeof children === 'function' ? children() : children}</>;
};

export default DataState;
