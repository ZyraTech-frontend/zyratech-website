/**
 * Write to the person who paid, without leaving the admin (C-143). They get an email; what was sent stays here, and the
 * payments mailbox gets a copy and any reply. Five states: loading, empty, error (Try again), populated, offline (banner).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { useDispatch } from 'react-redux';
import paymentService from '../../../services/paymentService';
import { addNotification } from '../../../store/slices/uiSlice';
import { DelayedSkeleton, SkeletonBox } from '../../states';
import { Card, CardHeader } from '../dashboard/overview/OverviewCards';
import { Button } from '../ui/AdminKit';

const MAX = 5000;
const when = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** `writeNow` changes when the person should start writing: the box scrolls into view and takes the cursor. */
const PaymentMessages = ({ payment, writeNow = 0 }) => {
  const dispatch = useDispatch();
  const [messages, setMessages] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const box = useRef(null);
  const { reference, studentName, studentEmail } = payment;

  const load = useCallback(async () => {
    setLoadError(false);
    try { setMessages(await paymentService.getMessages(reference)); } catch { setLoadError(true); }
  }, [reference]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!writeNow) return;
    box.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    box.current?.focus({ preventScroll: true });
  }, [writeNow]);

  const send = async () => {
    setSending(true);
    setError('');
    try {
      const sent = await paymentService.sendMessage(reference, text.trim());
      setMessages((m) => [...(m || []), sent]);
      setText('');
      dispatch(addNotification({ type: 'success', message: `Emailed to ${studentEmail}` }));
    } catch (err) {
      setError(err?.userMessage || "The email couldn't be sent. Please try again."); // what they wrote stays in the box
    } finally {
      setSending(false);
    }
  };

  return (
    <Card>
      <CardHeader title={`Message ${studentName}`} subtitle={`They get it as an email at ${studentEmail}`} icon={MessageSquare} />
      {loadError ? (
        <div role="alert" className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>Couldn&apos;t load the earlier messages.</span>
          <button type="button" onClick={load} className="shrink-0 font-medium underline underline-offset-2">Try again</button>
        </div>
      ) : messages === null ? (
        <DelayedSkeleton><SkeletonBox className="mb-4 h-16 rounded-2xl" /></DelayedSkeleton>
      ) : messages.length > 0 && (
        <ol aria-label="Messages sent" className="mb-5 max-h-[420px] space-y-4 overflow-y-auto">
          {messages.map((m) => (
            <li key={m.id} className="flex flex-col items-end">
              <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-3xl rounded-br-lg bg-[#004fa2] px-4 py-3 text-sm leading-relaxed text-white">{m.text}</p>
              <p className="mt-1 text-xs text-gray-500">{m.by} · {when(m.sentAt)} · Emailed</p>
            </li>
          ))}
        </ol>
      )}

      <label className="block">
        <span className="sr-only">Message to {studentName}</span>
        <textarea
          ref={box}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          maxLength={MAX}
          disabled={sending}
          placeholder="Write your message…"
          className="w-full resize-y rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2]/40 focus:ring-2 focus:ring-[#004fa2]/15"
        />
      </label>
      {error && <p role="alert" className="mt-2 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-gray-500">The greeting and sign-off are added for you. A copy goes to the payments mailbox, and so do replies.</p>
        <Button variant="primary" icon={Send} loading={sending} disabled={sending || !text.trim()} onClick={send} className="shrink-0">{sending ? 'Sending…' : 'Send'}</Button>
      </div>
    </Card>
  );
};

export default PaymentMessages;
