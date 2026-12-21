import React, { useCallback, useEffect, useState } from 'react';
import { History, ChevronDown, ChevronUp } from 'lucide-react';
import UserAvatar from './UserAvatar';
import { ErrorState, DelayedSkeleton } from '../../states';
import useAdminAccess from '../../../hooks/useAdminAccess';
import activityLogService from '../../../services/activityLogService';
import { describeAction, describeEntry, formatWhen, isDecision } from '../../../utils/activityFormat';

const Person = ({ entry, label, emptyText, note }) => (
  <div className="flex items-center gap-3 min-w-0">
    <UserAvatar user={entry?.user} size={32} />
    <div className="min-w-0">
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
      {entry ? (
        <p className="text-sm text-gray-900 truncate">
          <span className="font-semibold">{entry.user?.name || 'Unknown'}</span>
          {entry.user?.department ? <span className="text-gray-500"> · {entry.user.department}</span> : null}
          <span className="text-gray-500"> · {formatWhen(entry.createdAt)}</span>
          {note ? <span className="ml-2 inline-block capitalize text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">{note}</span> : null}
        </p>
      ) : (
        <p className="text-sm text-gray-500">{emptyText}</p>
      )}
    </div>
  </div>
);

/**
 * "Who did what" for one record (a course, a blog article...). Super admin only: other admins
 * see nothing and no request is made. The server enforces the same rule.
 *   <ActivityPanel entity="TrainingCourse" entityId={course.id} />
 * Records made before tracking began show "before tracking began" instead of a name.
 */
const ActivityPanel = ({ entity, entityId }) => {
  const { isSuper } = useAdminAccess();
  const [state, setState] = useState({ loading: true, error: null, data: null });
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    setState({ loading: true, error: null, data: null });
    try {
      const data = await activityLogService.getRecordHistory(entity, entityId);
      setState({ loading: false, error: null, data });
    } catch (error) {
      setState({ loading: false, error, data: null });
    }
  }, [entity, entityId]);

  useEffect(() => {
    if (isSuper && entity && entityId) load();
  }, [isSuper, entity, entityId, load]);

  if (!isSuper || !entityId) return null;

  const { loading, error, data } = state;
  const entries = data?.entries || [];
  const decision = entries.find(isDecision) || null; // newest first

  return (
    <section aria-label="Activity" className="bg-white rounded-3xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center gap-2 mb-4">
        <History size={18} className="text-gray-500" aria-hidden="true" />
        <h2 className="text-base font-semibold text-gray-900">Activity</h2>
      </div>

      {loading && (
        <DelayedSkeleton minHeight="min-h-[56px]">
          <div className="animate-pulse space-y-3" aria-busy="true">
            <div className="h-8 bg-gray-100 rounded" />
            <div className="h-8 bg-gray-100 rounded" />
          </div>
        </DelayedSkeleton>
      )}

      {!loading && error && <ErrorState error={error} onRetry={load} className="py-6" />}

      {!loading && !error && data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Person entry={data.created} label="Created by" emptyText="Created before tracking began" />
            <Person entry={data.lastEdited} label="Last edited by" emptyText="Not edited since tracking began" />
          </div>
          {decision && (
            <div className="mt-4">
              <Person
                entry={decision}
                label="Last decision by"
                emptyText=""
                note={describeAction(decision.action, decision.changes)}
              />
            </div>
          )}

          {entries.length === 0 ? (
            <p className="text-sm text-gray-500 mt-4">No recorded changes yet.</p>
          ) : (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                className="inline-flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-gray-900"
              >
                {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                Full history ({entries.length})
              </button>
              {open && (
                <ul className="mt-3 divide-y divide-gray-100">
                  {entries.map((e) => (
                    <li key={e.id} className="flex items-center gap-3 py-2">
                      <UserAvatar user={e.user} size={24} />
                      <p className="text-sm text-gray-800 min-w-0">
                        <span className="font-medium">{e.user?.name || 'Unknown'}</span>{' '}
                        <span className="text-gray-600">{describeEntry(e)}</span>
                        <span className="text-gray-500"> · {formatWhen(e.createdAt)}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default ActivityPanel;
