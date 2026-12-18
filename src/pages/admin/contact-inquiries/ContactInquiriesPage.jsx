/**
 * Contact inquiries (admin) - C-073 redesign in the dashboard style: an inbox list.
 * Permission key: `messages` (same as the API).
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Eye, Mail, MailOpen, RefreshCw, Trash2 } from 'lucide-react';
import { addNotification, openConfirmDialog } from '../../../store/slices/uiSlice';
import contactInquiryService from '../../../services/contactInquiryService';
import { useAuth } from '../../../hooks/useAuth';
import { canAccessFeature, isSuperAdmin } from '../../../utils/permissionHelper';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { DataState, SkeletonList } from '../../../components/states';
import {
  ActionsMenu, Avatar, Button, PageHeader, Pager, Pill, SearchInput, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import { INQUIRY_STATUS, subjectText } from '../../../components/admin/inbox/inboxConfig';
import { timeAgo } from '../../../utils/activityLogView';

const PER_PAGE = 15;
const NO_ACCESS = 'You need the Messages permission';

const ContactInquiriesPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userPermissions, userRole } = useAuth();
  const canManage = isSuperAdmin(userRole) || canAccessFeature(userPermissions, userRole, 'messages');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await contactInquiryService.getInquiries({ page: 1, limit: 100 });
      setItems(result.data || []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => ({
    total: items.length,
    new: items.filter((i) => (i.status || 'new') === 'new').length,
    read: items.filter((i) => i.status === 'read').length,
    replied: items.filter((i) => i.status === 'replied').length,
  }), [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((i) => status === 'all' || (i.status || 'new') === status)
      .filter((i) => !q || [i.name, i.email, i.message, i.subject, i.phone].some((v) => String(v || '').toLowerCase().includes(q)))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [items, search, status]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const filtersOn = search || status !== 'all';
  const reset = () => { setSearch(''); setStatus('all'); setPage(1); };

  const markRead = async (inq, next) => {
    try {
      await contactInquiryService.setStatus(inq.id, next);
      setItems((prev) => prev.map((i) => (i.id === inq.id ? { ...i, status: next } : i)));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: err.response?.data?.message || "Couldn't update the message" }));
    }
  };

  const remove = (inq) => {
    dispatch(openConfirmDialog({
      title: 'Delete message',
      message: `Delete the message from ${inq.name}? This can't be undone.`,
      isDangerous: true,
      confirmText: 'Delete',
      onConfirm: async () => {
        try {
          await contactInquiryService.deleteInquiry(inq.id);
          setItems((prev) => prev.filter((i) => i.id !== inq.id));
          dispatch(addNotification({ type: 'success', message: 'Message deleted' }));
        } catch (err) {
          dispatch(addNotification({ type: 'error', message: err.response?.data?.message || "Couldn't delete the message" }));
        }
      },
    }));
  };

  const menu = (inq) => [
    { label: 'Open', icon: Eye, onClick: () => navigate(`/admin/contact-inquiries/${inq.id}`) },
    { label: 'Email directly', icon: Mail, onClick: () => { window.location.href = `mailto:${inq.email}`; } },
    (inq.status || 'new') === 'new'
      ? { label: 'Mark as read', icon: MailOpen, onClick: () => markRead(inq, 'read'), disabled: !canManage, reason: NO_ACCESS }
      : inq.status === 'read' && { label: 'Mark as new', icon: Mail, onClick: () => markRead(inq, 'new'), disabled: !canManage, reason: NO_ACCESS },
    { label: 'Delete', icon: Trash2, danger: true, onClick: () => remove(inq), disabled: !canManage, reason: NO_ACCESS },
  ];

  return (
    <AdminLayout>
      <PageHeader
        title="Contact inquiries"
        subtitle="Messages sent from the website's Contact form."
        actions={<Button icon={RefreshCw} onClick={load} loading={loading}>Refresh</Button>}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        {!loading && items.length > 0 && (
          <StatRow items={[
            { label: 'New messages', value: stats.new, sub: stats.new ? 'Waiting for someone to read' : 'All caught up', onClick: () => { setStatus(status === 'new' ? 'all' : 'new'); setPage(1); } },
            { label: 'Read, no reply yet', value: stats.read, onClick: () => { setStatus(status === 'read' ? 'all' : 'read'); setPage(1); }, active: status === 'read' },
            { label: 'Replied', value: stats.replied, sub: stats.total ? `${Math.round((stats.replied / stats.total) * 100)}% of all` : null, onClick: () => { setStatus(status === 'replied' ? 'all' : 'replied'); setPage(1); }, active: status === 'replied' },
          ]} />
        )}

        <Toolbar>
          <Tabs
            label="Filter by status"
            value={status}
            onChange={(v) => { setStatus(v); setPage(1); }}
            items={[
              { value: 'all', label: 'All', count: stats.total },
              { value: 'new', label: 'New', count: stats.new },
              { value: 'read', label: 'Read', count: stats.read },
              { value: 'replied', label: 'Replied', count: stats.replied },
            ]}
          />
          <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search name, email, message…" />
            {filtersOn && <Button variant="ghost" onClick={reset} className="px-3">Clear</Button>}
          </div>
        </Toolbar>

        <DataState
          loading={loading}
          error={error}
          isEmpty={rows.length === 0}
          onRetry={load}
          skeleton={<SkeletonList />}
          empty={items.length > 0
            ? { message: 'No messages match these filters.', actionLabel: 'Clear filters', onAction: reset }
            : { message: 'No messages yet. Messages from the Contact form will appear here.' }}
        >
          <section className="bg-white rounded-3xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
            <ul className="divide-y divide-gray-100">
              {rows.map((inq) => {
                const unread = (inq.status || 'new') === 'new';
                return (
                  <li key={inq.id} className={`flex items-start gap-3 sm:gap-4 px-4 sm:px-5 py-4 hover:bg-gray-50/70 ${unread ? 'bg-[#004fa2]/[0.02]' : ''}`}>
                    <span className="relative">
                      <Avatar name={inq.name} />
                      {unread && <span className="absolute -right-0.5 -top-0.5 w-3 h-3 rounded-full bg-[#004fa2] ring-2 ring-white" aria-label="New" />}
                    </span>
                    <Link to={`/admin/contact-inquiries/${inq.id}`} className="min-w-0 flex-1 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 rounded-xl">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className={`text-sm truncate ${unread ? 'font-semibold text-gray-900' : 'font-medium text-gray-800'}`}>{inq.name || 'No name'}</span>
                        <span className="text-xs text-gray-400 truncate">{inq.email}</span>
                      </span>
                      <span className="mt-0.5 block text-sm text-gray-500 line-clamp-1">
                        <span className="text-gray-700">{subjectText(inq.subject)}</span> · {inq.message}
                      </span>
                    </Link>
                    <span className="hidden sm:block shrink-0"><Pill config={INQUIRY_STATUS[inq.status] || INQUIRY_STATUS.new} /></span>
                    <span className="w-24 shrink-0 text-right text-xs text-gray-400 pt-1" title={new Date(inq.createdAt).toLocaleString('en-GB')}>{timeAgo(inq.createdAt)}</span>
                    <ActionsMenu items={menu(inq)} label={`Actions for the message from ${inq.name}`} />
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-gray-100 px-5 py-4">
              <Pager page={current} total={filtered.length} perPage={PER_PAGE} onPage={setPage} />
            </div>
          </section>
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default ContactInquiriesPage;
