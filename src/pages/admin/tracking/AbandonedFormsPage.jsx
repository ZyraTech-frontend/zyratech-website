/**
 * Abandoned forms (admin) - C-087 redesign in the dashboard style.
 * References: "E-commerce real-time monitoring" and "Analytics UI - traffic sources" (Dribbble).
 * NOT connected to form tracking yet: the forms are samples and the screen says so (Q-009, C-048 step 2).
 * The old "Send Recovery Email" button closed the box and sent nothing (the API has no such route).
 * It now shows the email as a preview and the send button is switched off with the reason.
 */
import React, { useMemo, useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import {
  Avatar, Button, Dialog, Field, PageHeader, Pill, SearchInput, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import { SampleBanner, SplitBar } from '../../../components/admin/insights/InsightParts';
import { FORM_STATUS, abandonedForms, abandonedStats, recoveryTemplate } from '../../../utils/sampleInsights';
import { timeAgo } from '../../../utils/activityLogView';

const AbandonedFormsPage = () => {
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState(null);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const rows = useMemo(() => abandonedForms.filter((f) => (status === 'all' || f.status === status)
    && `${f.name} ${f.email} ${f.course}`.toLowerCase().includes(q.trim().toLowerCase())), [status, q]);
  const open = abandonedForms.find((f) => f.id === openId) || null;
  const count = (s) => abandonedForms.filter((f) => f.status === s).length;

  const openForm = (f) => {
    const t = recoveryTemplate(f.name, f.course);
    setSubject(t.subject);
    setMessage(t.message);
    setOpenId(f.id);
  };

  return (
    <AdminLayout>
      <PageHeader title="Abandoned forms" subtitle="People who started a course registration and did not finish it." />

      <div className="max-w-[1480px] space-y-5 pb-8">
        <SampleBanner>The forms below are examples, not real abandoned forms.</SampleBanner>

        <StatRow items={[
          { label: 'Abandoned forms', value: abandonedStats.total, sub: `Average ${abandonedStats.avgCompletion}% filled in` },
          { label: 'To contact', value: abandonedStats.pending, sub: 'Nobody has written to them yet', onClick: () => setStatus('pending'), active: status === 'pending' },
          { label: 'Recovered', value: abandonedStats.recovered, sub: 'Came back and finished', onClick: () => setStatus('recovered'), active: status === 'recovered' },
          { label: 'Recovery rate', value: `${abandonedStats.recoveryRate}%`, sub: `${abandonedStats.contacted} contacted so far` },
        ]} />

        <Toolbar>
          <Tabs
            label="Filter by status"
            value={status}
            onChange={setStatus}
            items={[
              { value: 'all', label: 'All', count: abandonedForms.length },
              ...Object.keys(FORM_STATUS).map((k) => ({ value: k, label: FORM_STATUS[k].label, count: count(k) })),
            ]}
          />
          <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
            <SearchInput value={q} onChange={setQ} placeholder="Search name, email, course…" />
            {(q || status !== 'all') && <Button variant="ghost" className="px-3" onClick={() => { setQ(''); setStatus('all'); }}>Clear</Button>}
          </div>
        </Toolbar>

        {rows.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center text-sm text-gray-500">No forms match these filters.</div>
        ) : (
          <ul className="grid grid-cols-1 lg:grid-cols-2 gap-5" aria-label="Abandoned forms">
            {rows.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => openForm(f)}
                  className="w-full text-left rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] outline-none transition-shadow hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)] focus-visible:ring-2 focus-visible:ring-[#004fa2]/30"
                >
                  <div className="flex items-start gap-3">
                    <Avatar name={f.name} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900 truncate">{f.name}</p>
                      <p className="text-xs text-gray-500 truncate">{f.email}</p>
                    </div>
                    <Pill config={FORM_STATUS[f.status]} />
                  </div>
                  <p className="mt-4 text-sm text-gray-900">{f.course}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex-1"><SplitBar label={`${f.percent}% filled in`} parts={[{ value: f.percent, className: 'bg-[#004fa2]' }, { value: 100 - f.percent, className: 'bg-transparent' }]} /></div>
                    <span className="text-xs tabular-nums text-gray-500">{f.percent}%</span>
                  </div>
                  <p className="mt-2 text-xs text-gray-400">Stopped at “{f.step}” (step {f.done} of {f.steps}) · {timeAgo(f.at)}</p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog open={!!open} onClose={() => setOpenId(null)} labelledBy="abandoned-title" size="lg">
        {open && (
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-4 pr-10">
              <Avatar name={open.name} size="lg" />
              <div className="min-w-0">
                <h2 id="abandoned-title" className="text-xl font-medium text-gray-900 truncate">{open.name}</h2>
                <p className="text-sm text-gray-500 truncate">{open.course}</p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-gray-50 p-4">
              <Field icon={Mail} label="Email">{open.email}</Field>
              <Field icon={Phone} label="Phone">{open.phone}</Field>
              <Field icon={MapPin} label="Location">{open.location} · {open.device}</Field>
              <Field label="Schedule chosen">{open.schedule}</Field>
              <Field label="Stopped at">{open.step} ({open.percent}% filled in)</Field>
              <Field label="Emails sent so far">{open.emails}</Field>
            </div>

            <h3 className="mt-6 text-sm font-medium text-gray-900">Recovery email</h3>
            <p className="text-xs text-gray-500">A preview of what would be sent to {open.email}.</p>
            <label className="mt-3 block text-xs text-gray-500" htmlFor="rec-subject">Subject</label>
            <input id="rec-subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 w-full rounded-2xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#004fa2]/40 focus:ring-2 focus:ring-[#004fa2]/15" />
            <label className="mt-3 block text-xs text-gray-500" htmlFor="rec-message">Message</label>
            <textarea id="rec-message" rows={9} value={message} onChange={(e) => setMessage(e.target.value)} className="mt-1 w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2]/40 focus:ring-2 focus:ring-[#004fa2]/15" />

            <div className="mt-5 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-xs text-gray-500">Sending is switched off: the API has no route for recovery emails yet.</p>
              <div className="flex gap-2 justify-end">
                <Button variant="secondary" onClick={() => setOpenId(null)}>Close</Button>
                <Button variant="primary" icon={Send} disabled title="The API cannot send recovery emails yet">Send email</Button>
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </AdminLayout>
  );
};

export default AbandonedFormsPage;
