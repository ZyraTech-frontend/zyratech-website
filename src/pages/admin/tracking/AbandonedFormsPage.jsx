/**
 * Abandoned forms (super admin) - people who ticked "save my progress" on a course application and
 * did not finish (C-088, C-091). Real rows from GET /admin/application-drafts; the reminder is the
 * editable "application_draft_recovery" email. The API only keeps name, email, course and the last
 * step saved, so nothing else is shown. Rows are deleted 30 days after their last change.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { CalendarDays, Clock, GraduationCap, ListChecks, Mail, Send } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import {
  Avatar, Button, Dialog, Field, PageHeader, Pill, SearchInput, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import { DataState, SkeletonCards } from '../../../components/states';
import applicationDraftService from '../../../services/applicationDraftService';
import { addNotification } from '../../../store/slices/uiSlice';
import { timeAgo } from '../../../utils/activityLogView';

const MAX_REMINDERS = 3; // same limit as the API, which has the final say
const STATUS = {
  pending: { label: 'To contact', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  contacted: { label: 'Reminded', pill: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500' },
  recovered: { label: 'Finished', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
};
// Step keys saved by CourseApplicationForm
const STEP = {
  personal: 'Personal details', background: 'Background', preferences: 'Preferences', professional: 'Professional info', review: 'Review and submit',
};
const stepLabel = (s) => STEP[s] || s || 'Unknown';
const who = (d) => d.name || d.email;
const dateText = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const reminders = (n) => (n === 0 ? 'No reminder sent' : `${n} of ${MAX_REMINDERS} reminders sent`);

/** Why a reminder can't be sent, or null when it can. */
const blockedReason = (d) => {
  if (d.status === 'recovered') return 'They finished their application, so no reminder is needed.';
  if (d.emailsSent >= MAX_REMINDERS) return `All ${MAX_REMINDERS} reminders have been sent.`;
  return null;
};
const HOUR = 60 * 60 * 1000;

const AbandonedFormsPage = () => {
  const dispatch = useDispatch();
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await applicationDraftService.list();
      setItems(data.items);
      setStats(data.stats);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const rows = useMemo(() => items.filter((d) => (status === 'all' || d.status === status)
    && `${d.name || ''} ${d.email} ${d.courseTitle}`.toLowerCase().includes(q.trim().toLowerCase())), [items, status, q]);
  const open = items.find((d) => d.id === openId) || null;
  const total = stats.total || 0;
  const filtersOn = q || status !== 'all';
  const clear = () => { setQ(''); setStatus('all'); };
  const toggle = (s) => () => setStatus(status === s ? 'all' : s);
  const close = useCallback(() => setOpenId(null), []);

  const send = async () => {
    setSending(true);
    setSendError('');
    try {
      await applicationDraftService.sendReminder(open.id);
      dispatch(addNotification({ type: 'success', message: `Reminder sent to ${open.email}` }));
      setOpenId(null);
      await load();
    } catch (err) {
      setSendError(err?.userMessage || "Couldn't send the reminder. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const blocked = open && blockedReason(open);
  const recent = open && !blocked && Date.now() - new Date(open.updatedAt) < HOUR;

  return (
    <AdminLayout>
      <PageHeader title="Abandoned forms" subtitle="People who started a course application, asked us to save it, and did not finish." />

      <div className="max-w-[1480px] space-y-5 pb-8">
        <DataState
          loading={loading}
          error={error}
          isEmpty={items.length === 0}
          onRetry={load}
          skeleton={<SkeletonCards count={4} columns="lg:grid-cols-2" />}
          empty={{ message: 'No unfinished applications. People appear here when they tick "save my progress" and leave before the end.' }}
        >
          <StatRow items={[
            { label: 'Saved forms', value: total, sub: 'Kept for 30 days' },
            { label: 'To contact', value: stats.pending || 0, sub: 'No reminder sent yet', onClick: toggle('pending'), active: status === 'pending' },
            { label: 'Reminded', value: stats.contacted || 0, sub: 'Not finished yet', onClick: toggle('contacted'), active: status === 'contacted' },
            { label: 'Finished', value: stats.recovered || 0, sub: total ? `${Math.round(((stats.recovered || 0) / total) * 100)}% of saved forms` : 'Came back and applied', onClick: toggle('recovered'), active: status === 'recovered' },
          ]} />

          <Toolbar>
            <Tabs
              label="Filter by status"
              value={status}
              onChange={setStatus}
              items={[
                { value: 'all', label: 'All', count: total },
                ...Object.keys(STATUS).map((k) => ({ value: k, label: STATUS[k].label, count: stats[k] || 0 })),
              ]}
            />
            <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
              <SearchInput value={q} onChange={setQ} placeholder="Search name, email, course…" />
              {filtersOn && <Button variant="ghost" className="px-3" onClick={clear}>Clear</Button>}
            </div>
          </Toolbar>

          {rows.length === 0 ? (
            <div className="rounded-3xl bg-white p-10 text-center text-sm text-gray-500">No forms match these filters.</div>
          ) : (
            <ul className="grid grid-cols-1 lg:grid-cols-2 gap-5" aria-label="Abandoned forms">
              {rows.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => { setSendError(''); setOpenId(d.id); }}
                    className="w-full text-left rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] outline-none transition-shadow hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)] focus-visible:ring-2 focus-visible:ring-[#004fa2]/30"
                  >
                    <span className="flex items-start gap-3">
                      <Avatar name={who(d)} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-gray-900 truncate">{who(d)}</span>
                        <span className="block text-xs text-gray-500 truncate">{d.name ? d.email : 'No name given'}</span>
                      </span>
                      <Pill config={STATUS[d.status] || STATUS.pending} />
                    </span>
                    <span className="mt-4 block text-sm text-gray-900">{d.courseTitle}</span>
                    <span className="mt-1.5 block text-xs text-gray-500">Last step saved: {stepLabel(d.step)}</span>
                    <span className="mt-1 block text-xs text-gray-400">
                      {reminders(d.emailsSent)}{d.lastEmailAt ? ` · last ${timeAgo(d.lastEmailAt)}` : ` · started ${timeAgo(d.createdAt)}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {total > items.length && <p className="px-1 text-xs text-gray-500">Showing the {items.length} most recent of {total}.</p>}
        </DataState>
      </div>

      <Dialog open={!!open} onClose={close} labelledBy="abandoned-title">
        {open && (
          <>
            <div className="p-6 sm:p-7">
              <div className="flex items-center gap-4 pr-10">
                <Avatar name={who(open)} size="lg" />
                <div className="min-w-0">
                  <h2 id="abandoned-title" className="text-xl font-medium text-gray-900 truncate">{who(open)}</h2>
                  <div className="mt-1.5"><Pill config={STATUS[open.status] || STATUS.pending} /></div>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                <Field icon={Mail} label="Email"><span className="break-all">{open.email}</span></Field>
                <Field icon={GraduationCap} label="Course">{open.courseTitle}</Field>
                <Field icon={ListChecks} label="Last step saved">{stepLabel(open.step)}</Field>
                <Field icon={CalendarDays} label="Started">{dateText(open.createdAt)}</Field>
                <Field icon={Send} label="Reminders">{reminders(open.emailsSent)}</Field>
                <Field icon={Clock} label="Last reminder">{open.lastEmailAt ? timeAgo(open.lastEmailAt) : 'None yet'}</Field>
              </div>

              <p className={`mt-6 rounded-2xl p-4 text-sm ${recent ? 'bg-amber-50 text-amber-800' : 'bg-gray-50 text-gray-600'}`}>
                {blocked || (recent
                  ? 'This changed less than an hour ago. They may still be filling in the form.'
                  : `This emails ${open.email} straight away, with a link back to the application form.`)}
              </p>
              {!blocked && (
                <p className="mt-3 text-sm text-gray-500">
                  Want different wording? <Link to="/admin/settings/email/templates" className="font-medium text-[#004fa2] hover:underline outline-none focus-visible:underline">Edit the email template</Link>.
                </p>
              )}
              {sendError && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{sendError}</p>}
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-gray-100 p-5 sm:flex-row sm:justify-end">
              <Button onClick={close}>Close</Button>
              {!blocked && <Button variant="primary" icon={Send} loading={sending} disabled={sending} onClick={send}>Send reminder</Button>}
            </div>
          </>
        )}
      </Dialog>
    </AdminLayout>
  );
};

export default AbandonedFormsPage;
