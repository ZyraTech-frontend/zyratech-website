/**
 * Email templates (super admin, C-105): every email the system sends, grouped. Opens the editor.
 * The old page here saved templates that nothing ever read. Newsletter templates have their own page.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Briefcase, ChevronRight, CreditCard, FolderKanban, GraduationCap, Handshake, Mail, MessageSquare, Newspaper, Palette, RotateCcw, ShieldCheck,
} from 'lucide-react';
import AdminLayout from '../../../../components/admin/layout/AdminLayout';
import { BackLink, Button, PageHeader, Pill, SearchInput, Tabs, Toolbar } from '../../../../components/admin/ui/AdminKit';
import { DataState, SkeletonList } from '../../../../components/states';
import EmailBrandDialog from '../../../../components/admin/email/EmailBrandDialog';
import emailWordingService from '../../../../services/emailWordingService';
import { addNotification } from '../../../../store/slices/uiSlice';
import { EDITED } from '../../../../utils/emailWording';

const ICONS = { Training: GraduationCap, Careers: Briefcase, Payments: CreditCard, Refunds: RotateCcw, Projects: FolderKanban, Partnerships: Handshake, Newsletter: Newspaper, Accounts: ShieldCheck, Contact: MessageSquare };
const plain = (s) => String(s || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => `[${k.replace(/([A-Z])/g, ' $1').toLowerCase()}]`);

const EmailTemplatesPage = () => {
  const dispatch = useDispatch();
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [q, setQ] = useState('');
  const [who, setWho] = useState('all');
  const [brandOpen, setBrandOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try { setEmails(await emailWordingService.list()); } catch (err) { setError(err); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const is = useCallback((e, v) => v === 'all' || (v === 'edited' ? e.edited : e.audience === v), []);
  const groups = useMemo(() => {
    const found = emails.filter((e) => is(e, who) && `${e.label} ${e.group} ${e.subject} ${e.description}`.toLowerCase().includes(q.trim().toLowerCase()));
    return [...new Set(found.map((e) => e.group))].map((g) => [g, found.filter((e) => e.group === g)]);
  }, [emails, q, who, is]);
  const tab = (value, label) => ({ value, label, count: emails.filter((e) => is(e, value)).length });

  return (
    <AdminLayout>
      <PageHeader
        back={<BackLink to="/admin/settings" label="Settings" />}
        title="Email templates"
        subtitle="The wording of every email the system sends. Changes apply from the next email."
        actions={<Button icon={Palette} onClick={() => setBrandOpen(true)}>Logo, colour and footer</Button>}
      />
      <div className="max-w-[1480px] space-y-5 pb-8">
        <Toolbar>
          <Tabs label="Filter emails" value={who} onChange={setWho} items={[tab('all', 'All'), tab('public', 'To the public'), tab('team', 'To your team'), tab('edited', 'Edited')]} />
          <div className="flex flex-1 xl:justify-end"><SearchInput value={q} onChange={setQ} placeholder="Search emails…" /></div>
        </Toolbar>
        <DataState loading={loading} error={error} isEmpty={emails.length === 0} onRetry={load} skeleton={<SkeletonList />} empty={{ message: 'No emails to show.' }}>
          {groups.length === 0 && <div className="rounded-3xl bg-white p-10 text-center text-sm text-gray-500">No emails match.</div>}
          <div className="grid gap-5 lg:grid-cols-2">
            {groups.map(([group, list]) => {
              const Icon = ICONS[group] || Mail;
              return (
                <section key={group} aria-labelledby={`group-${group}`} className="self-start rounded-3xl bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                  <h2 id={`group-${group}`} className="flex items-center gap-3 px-3 pb-2 pt-2 font-medium text-gray-900">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#004fa2]/10 text-[#004fa2]"><Icon size={17} aria-hidden="true" /></span>{group}
                  </h2>
                  <ul>
                    {list.map((e) => (
                      <li key={e.name}>
                        <Link to={`/admin/settings/email/templates/${e.name}`} className="group flex items-center gap-3 rounded-2xl px-3 py-3 outline-none hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium text-gray-900">{e.label}</span>
                            <span className="mt-0.5 block truncate text-xs text-gray-500">{plain(e.subject)}</span>
                          </span>
                          {e.edited && <Pill config={EDITED} />}
                          <ChevronRight size={17} className="shrink-0 text-gray-300 group-hover:text-[#004fa2]" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </DataState>
      </div>
      {brandOpen && <EmailBrandDialog onClose={() => setBrandOpen(false)} onSaved={() => dispatch(addNotification({ type: 'success', message: 'Brand saved. The next email uses it.' }))} />}
    </AdminLayout>
  );
};

export default EmailTemplatesPage;
