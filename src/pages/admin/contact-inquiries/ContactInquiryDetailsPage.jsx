/**
 * Contact inquiry details (admin) - C-073 redesign: the message, the reply box and the contact card.
 * Reply = POST /admin/contact-inquiries/:id/reply (emails the sender and marks it replied).
 * Five states: loading (delayed skeleton), error (Try again), not found, populated, offline (global banner).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  CalendarDays, CheckCircle2, Hash, Mail, MailOpen, MessageSquareText, Phone, SearchX, Send, Tag, Trash2,
} from 'lucide-react';
import { addNotification, openConfirmDialog } from '../../../store/slices/uiSlice';
import contactInquiryService from '../../../services/contactInquiryService';
import { useAuth } from '../../../hooks/useAuth';
import { canAccessFeature, isSuperAdmin } from '../../../utils/permissionHelper';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import {
  Avatar, BackLink, Button, CopyChip, Field, PageHeader, Pill,
} from '../../../components/admin/ui/AdminKit';
import { INQUIRY_STATUS, subjectText } from '../../../components/admin/inbox/inboxConfig';

const when = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
const NO_ACCESS = 'You need the Messages permission';

const ContactInquiryDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userPermissions, userRole } = useAuth();
  const canManage = isSuperAdmin(userRole) || canAccessFeature(userPermissions, userRole, 'messages');

  const [inquiry, setInquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [sentNow, setSentNow] = useState(null);

  const load = useCallback(async () => {
    setLoadError(null);
    setLoading(true);
    try {
      setInquiry(await contactInquiryService.getInquiryById(id));
    } catch (err) {
      if (err?.response?.status === 404) setInquiry(null);
      else setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const setStatus = async (status) => {
    try {
      await contactInquiryService.setStatus(id, status);
      setInquiry((prev) => ({ ...prev, status }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: err.response?.data?.message || "Couldn't update the message" }));
    }
  };

  const send = async () => {
    if (!reply.trim()) return;
    setSending(true);
    try {
      const updated = await contactInquiryService.replyToInquiry(id, reply.trim());
      setInquiry((prev) => ({ ...prev, ...(updated || {}), status: 'replied' }));
      setSentNow({ text: reply.trim(), at: new Date().toISOString() });
      setReply('');
      dispatch(addNotification({ type: 'success', message: `Reply emailed to ${inquiry.email}` }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: err.response?.data?.message || "Couldn't send the reply" }));
    } finally {
      setSending(false);
    }
  };

  const remove = () => {
    dispatch(openConfirmDialog({
      title: 'Delete message',
      message: `Delete the message from ${inquiry.name}? This can't be undone.`,
      isDangerous: true,
      confirmText: 'Delete',
      onConfirm: async () => {
        try {
          await contactInquiryService.deleteInquiry(id);
          dispatch(addNotification({ type: 'success', message: 'Message deleted' }));
          navigate('/admin/contact-inquiries');
        } catch (err) {
          dispatch(addNotification({ type: 'error', message: err.response?.data?.message || "Couldn't delete the message" }));
        }
      },
    }));
  };

  const back = <BackLink to="/admin/contact-inquiries" label="All messages" />;

  if (loading) return <AdminLayout><div className="max-w-[1480px] space-y-5">{back}<DelayedSkeleton><SkeletonDetail /></DelayedSkeleton></div></AdminLayout>;
  if (loadError) return <AdminLayout><div className="max-w-[1480px] space-y-5">{back}<div className="bg-white rounded-3xl"><ErrorState error={loadError} onRetry={load} /></div></div></AdminLayout>;
  if (!inquiry) {
    return (
      <AdminLayout>
        <div className="max-w-[1480px] space-y-5">
          {back}
          <div className="bg-white rounded-3xl px-6 py-14 text-center">
            <SearchX className="mx-auto text-gray-300" size={36} aria-hidden="true" />
            <p className="mt-3 font-medium text-gray-900">Message not found</p>
            <p className="text-sm text-gray-500 mt-1">It may have been deleted.</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const status = inquiry.status || 'new';
  const replied = status === 'replied';

  return (
    <AdminLayout>
      <PageHeader
        back={back}
        eyebrow={<><Pill config={INQUIRY_STATUS[status] || INQUIRY_STATUS.new} /><span className="text-sm text-gray-400">{subjectText(inquiry.subject)}</span></>}
        title={`Message from ${inquiry.name || 'a visitor'}`}
        subtitle={`Sent ${when(inquiry.createdAt)}`}
        actions={(
          <>
            {status === 'new' && <Button icon={MailOpen} onClick={() => setStatus('read')} disabled={!canManage} title={!canManage ? NO_ACCESS : undefined}>Mark as read</Button>}
            {status === 'read' && <Button icon={Mail} onClick={() => setStatus('new')} disabled={!canManage} title={!canManage ? NO_ACCESS : undefined}>Mark as new</Button>}
            <Button variant="danger" icon={Trash2} onClick={remove} disabled={!canManage} title={!canManage ? NO_ACCESS : undefined}>Delete</Button>
          </>
        )}
      />

      <div className="max-w-[1480px] grid grid-cols-1 lg:grid-cols-12 gap-5 pb-8">
        <div className="lg:col-span-8 space-y-5">
          <Card className="p-6">
            <div className="flex items-start gap-3">
              <Avatar name={inquiry.name} />
              <div className="min-w-0 flex-1">
                <p className="text-sm"><span className="font-medium text-gray-900">{inquiry.name}</span> <span className="text-gray-400">&lt;{inquiry.email}&gt;</span></p>
                <p className="text-xs text-gray-400">{when(inquiry.createdAt)}</p>
                <p className="mt-4 whitespace-pre-line break-words text-[15px] leading-relaxed text-gray-800">{inquiry.message}</p>
              </div>
            </div>
          </Card>

          {sentNow && (
            <Card className="p-6 bg-[#004fa2]/[0.04]">
              <p className="flex items-center gap-2 text-sm font-medium text-[#004fa2]"><CheckCircle2 size={16} aria-hidden="true" />Your reply was emailed · {when(sentNow.at)}</p>
              <p className="mt-3 whitespace-pre-line break-words text-sm text-gray-700">{sentNow.text}</p>
            </Card>
          )}

          <Card className="p-6">
            <CardHeader
              title={replied ? 'Send another reply' : 'Reply'}
              subtitle={`Goes by email to ${inquiry.email} and marks the message as replied`}
              icon={MessageSquareText}
            />
            {replied && !sentNow && (
              <p className="mb-4 rounded-2xl bg-gray-50 px-4 py-3 text-sm text-gray-500">This message was already answered. Earlier replies are in the team mailbox; the admin doesn't keep a copy yet.</p>
            )}
            <label className="block">
              <span className="sr-only">Reply message</span>
              <textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                rows={7}
                disabled={!canManage}
                placeholder={`Hi ${String(inquiry.name || '').split(' ')[0] || 'there'},\n\nThanks for getting in touch…`}
                className="w-full resize-y rounded-2xl border border-gray-200 px-4 py-3 text-sm leading-relaxed outline-none focus:border-[#004fa2]/40 focus:ring-2 focus:ring-[#004fa2]/15 disabled:bg-gray-50"
              />
            </label>
            <div className="mt-3 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-xs text-gray-400">{reply.trim().length ? `${reply.trim().length} characters` : 'Write your reply above'}</p>
              <Button variant="primary" icon={Send} loading={sending} onClick={send} disabled={!canManage || !reply.trim() || sending} title={!canManage ? NO_ACCESS : undefined}>
                {sending ? 'Sending…' : 'Send reply'}
              </Button>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <Avatar name={inquiry.name} size="lg" />
              <div className="min-w-0">
                <p className="text-xs text-gray-400">From</p>
                <p className="text-lg font-medium text-gray-900 truncate">{inquiry.name}</p>
              </div>
            </div>
            <div className="mt-5 space-y-4">
              <Field icon={Mail} label="Email"><a href={`mailto:${inquiry.email}`} className="hover:text-[#004fa2] break-all">{inquiry.email}</a></Field>
              {inquiry.phone && <Field icon={Phone} label="Phone"><a href={`tel:${inquiry.phone}`} className="hover:text-[#004fa2]">{inquiry.phone}</a></Field>}
              <Field icon={Tag} label="Topic">{subjectText(inquiry.subject)}</Field>
              <Field icon={CalendarDays} label="Sent">{when(inquiry.createdAt)}</Field>
            </div>
          </Card>
          <Card className="p-6">
            <Field icon={Hash} label="Message ID"><CopyChip value={inquiry.id} label="Copy message ID" /></Field>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ContactInquiryDetailsPage;
