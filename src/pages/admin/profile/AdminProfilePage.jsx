/**
 * My profile (admin) - C-082 redesign in the dashboard style.
 * Fixed on the way: Team and Location were filled with made-up defaults ("Software Engineering",
 * "Ghana") and the team was silently dropped by the API (it only takes Media / Software / Training /
 * CAO), so the team is now shown, not edited; the password form only checked 8 characters (the API
 * wants upper, lower, number and symbol too); "Active sessions" was one invented row (now the real
 * list from /auth/sessions with sign-out); the activity list never loaded (it read a promise as a list);
 * the notification switches saved settings nothing reads, so they are gone (CARRY-FORWARD C-082).
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Briefcase, CalendarDays, Camera, Clock, IdCard, KeyRound, Laptop, Lock, LogOut, Mail, MapPin, Phone, ShieldCheck, Smartphone,
} from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { useAuth } from '../../../hooks/useAuth';
import { changePassword, updateUserProfile, uploadUserAvatar, verifySession } from '../../../store/slices/authSlice';
import { addNotification, openConfirmDialog } from '../../../store/slices/uiSlice';
import authService from '../../../services/authService';
import activityLogService from '../../../services/activityLogService';
import { normalizeAvatarUrl } from '../../../utils/avatar';
import { passwordProblem } from '../../../utils/passwordRules';
import { markSessions } from '../../../utils/sessionView';
import { timeAgo } from '../../../utils/activityLogView';
import { PasswordChecklist, PasswordField } from '../../../components/admin/auth/AuthKit';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import { Avatar, Button, Field, PageHeader, Pill } from '../../../components/admin/ui/AdminKit';
import RecoveryCodesModal from '../../../components/admin/auth/RecoveryCodesModal';

const ACCOUNT = {
  active: { label: 'Active', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  pending_password: { label: 'Needs a new password', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  deactivated: { label: 'Deactivated', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
};
const KYC = {
  not_submitted: { label: 'ID not sent', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-300' },
  pending: { label: 'ID being checked', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  verified: { label: 'ID verified', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  rejected: { label: 'ID rejected', pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};
const ROLE = { super_admin: 'Super admin', admin: 'Administrator' };
const dateText = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : null);
const dateTime = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Never');
const errText = (err, fallback) => (typeof err === 'string' ? err : err?.response?.data?.error?.message || err?.message || fallback);

const fromUser = (u) => ({
  firstName: u?.firstName || (u?.name ? u.name.split(' ')[0] : ''),
  lastName: u?.lastName || (u?.name ? u.name.split(' ').slice(1).join(' ') : ''),
  phone: u?.phone || '',
  location: u?.location || '',
  bio: u?.bio || '',
});

const inputClass = (error) => `mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20 disabled:bg-gray-50 disabled:text-gray-500 ${error ? 'border-red-300' : 'border-gray-200'}`;

const TABS = [
  { id: 'details', label: 'Your details' },
  { id: 'security', label: 'Password & devices' },
];

const AdminProfilePage = () => {
  const dispatch = useDispatch();
  const { user, userRole } = useAuth();
  const isSuper = userRole === 'super_admin';
  const fileRef = useRef(null);

  const [tab, setTab] = useState('details');
  const [form, setForm] = useState(fromUser(user));
  const [saved, setSaved] = useState(fromUser(user));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [avatar, setAvatar] = useState(normalizeAvatarUrl(user?.avatar));
  const [uploading, setUploading] = useState(false);

  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  const [sessions, setSessions] = useState(null);
  const [sessionsError, setSessionsError] = useState(false);
  const [activity, setActivity] = useState(null);

  // Recovery codes state
  const [recoveryCodeCount, setRecoveryCodeCount] = useState(null);
  const [recoveryCodesLoading, setRecoveryCodesLoading] = useState(false);
  const [showRecoveryCodes, setShowRecoveryCodes] = useState(false);
  const [newRecoveryCodes, setNewRecoveryCodes] = useState([]);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [showVerifyDialog, setShowVerifyDialog] = useState(false);

  useEffect(() => { dispatch(verifySession()); }, [dispatch]);
  const loadedFor = useRef(null);
  useEffect(() => {
    if (!user || loadedFor.current === user.id) return;
    loadedFor.current = user.id;
    setForm(fromUser(user));
    setSaved(fromUser(user));
    setAvatar(normalizeAvatarUrl(user.avatar));
  }, [user]);

  const loadSessions = useCallback(async () => {
    setSessionsError(false);
    try {
      const rows = await authService.getActiveSessions();
      setSessions(markSessions(Array.isArray(rows) ? rows : [], typeof navigator !== 'undefined' ? navigator.userAgent : ''));
    } catch {
      setSessionsError(true);
      setSessions([]);
    }
  }, []);

  useEffect(() => { if (tab === 'security' && sessions === null) loadSessions(); }, [tab, sessions, loadSessions]);

  // Load recovery code count when security tab opens
  const loadRecoveryCodeCount = useCallback(async () => {
    if (!user?.twoFactorEnabled) return;
    try {
      const status = await authService.getRecoveryCodeStatus();
      setRecoveryCodeCount(status?.unusedCount ?? null);
    } catch {
      setRecoveryCodeCount(null);
    }
  }, [user?.twoFactorEnabled]);

  useEffect(() => {
    if (tab === 'security' && user?.twoFactorEnabled && recoveryCodeCount === null) {
      loadRecoveryCodeCount();
    }
  }, [tab, user?.twoFactorEnabled, recoveryCodeCount, loadRecoveryCodeCount]);

  useEffect(() => {
    if (!isSuper || !user?.id) return;
    activityLogService.getLogs({ userId: user.id, limit: 6 })
      .then((res) => setActivity(res?.logs || []))
      .catch(() => setActivity([]));
  }, [isSuper, user?.id]);

  const dirty = useMemo(() => Object.keys(form).some((k) => form[k] !== saved[k]), [form, saved]);
  const name = `${form.firstName} ${form.lastName}`.trim() || user?.name || 'Your name';
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: '' })); };

  const saveDetails = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.firstName.trim()) next.firstName = 'Add your first name';
    if (!form.lastName.trim()) next.lastName = 'Add your last name';
    if (form.phone.trim() && !/^\+?[0-9\s-]{9,16}$/.test(form.phone.trim())) next.phone = 'Use digits only, for example 024 000 0000 or +233 24 000 0000';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      const payload = { firstName: form.firstName.trim(), lastName: form.lastName.trim(), phone: form.phone.trim(), location: form.location.trim(), bio: form.bio.trim() };
      await dispatch(updateUserProfile(payload)).unwrap();
      setSaved({ ...payload });
      setForm({ ...payload });
      dispatch(addNotification({ type: 'success', message: 'Your details are saved' }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: errText(err, "Couldn't save your details. Please try again.") }));
    } finally {
      setSaving(false);
    }
  };

  const pickPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      dispatch(addNotification({ type: 'error', message: 'Choose a JPG, PNG or WebP photo' }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      dispatch(addNotification({ type: 'error', message: 'That photo is bigger than 10 MB' }));
      return;
    }
    const before = avatar;
    const preview = URL.createObjectURL(file);
    setAvatar(preview);
    setUploading(true);
    try {
      const res = await dispatch(uploadUserAvatar(file)).unwrap();
      const url = normalizeAvatarUrl(res?.avatar || res?.user?.avatar || res?.url || res?.avatarUrl);
      if (url) setAvatar(url);
      dispatch(addNotification({ type: 'success', message: 'Photo updated' }));
    } catch (err) {
      setAvatar(before);
      dispatch(addNotification({ type: 'error', message: errText(err, "Couldn't upload the photo") }));
    } finally {
      setUploading(false);
      URL.revokeObjectURL(preview);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    if (!pw.current) { setPwError('Enter your current password'); return; }
    const problem = passwordProblem(pw.next);
    if (problem) { setPwError(problem); return; }
    if (pw.next !== pw.confirm) { setPwError('The two new passwords are different'); return; }
    if (pw.next === pw.current) { setPwError('Choose a password you are not using now'); return; }
    setPwBusy(true);
    try {
      await dispatch(changePassword({ currentPassword: pw.current, newPassword: pw.next })).unwrap();
      setPw({ current: '', next: '', confirm: '' });
      dispatch(addNotification({ type: 'success', message: 'Password changed' }));
    } catch (err) {
      setPwError(errText(err, "Couldn't change the password. Check your current password."));
    } finally {
      setPwBusy(false);
    }
  };

  const signOut = (s) => dispatch(openConfirmDialog({
    title: 'Sign out this device',
    message: `Sign out ${s.name}? Anyone using it will have to sign in again.`,
    confirmText: 'Sign out',
    isDangerous: true,
    onConfirm: async () => {
      try {
        await authService.revokeSession(s.id);
        setSessions((prev) => prev.filter((x) => x.id !== s.id));
        dispatch(addNotification({ type: 'success', message: 'Signed out' }));
      } catch { dispatch(addNotification({ type: 'error', message: "Couldn't sign that device out" })); }
    },
  }));

  const signOutOthers = () => dispatch(openConfirmDialog({
    title: 'Sign out every other device',
    message: 'You stay signed in here. Every other device has to sign in again.',
    confirmText: 'Sign out others',
    isDangerous: true,
    onConfirm: async () => {
      try {
        await authService.revokeAllSessions();
        await loadSessions();
        dispatch(addNotification({ type: 'success', message: 'Other devices signed out' }));
      } catch { dispatch(addNotification({ type: 'error', message: "Couldn't sign the other devices out" })); }
    },
  }));

  const startRegenerateRecoveryCodes = () => {
    setVerifyCode('');
    setVerifyError('');
    setShowVerifyDialog(true);
  };

  const regenerateRecoveryCodes = async (e) => {
    e.preventDefault();
    setVerifyError('');
    if (verifyCode.length !== 6) {
      setVerifyError('Enter your 6-digit code');
      return;
    }
    setRecoveryCodesLoading(true);
    try {
      const result = await authService.regenerateRecoveryCodes(verifyCode);
      setNewRecoveryCodes(result?.recoveryCodes || []);
      setShowRecoveryCodes(true);
      setShowVerifyDialog(false);
      setVerifyCode('');
      setRecoveryCodeCount(result?.recoveryCodes?.length || 10);
      dispatch(addNotification({ type: 'success', message: 'Recovery codes regenerated' }));
    } catch (err) {
      setVerifyError(errText(err, 'Invalid code. Check your authenticator app.'));
    } finally {
      setRecoveryCodesLoading(false);
    }
  };

  const closeRecoveryCodesModal = () => {
    setShowRecoveryCodes(false);
    setNewRecoveryCodes([]);
  };

  return (
    <AdminLayout>
      <PageHeader title="My profile" subtitle="Your details, password and the devices you're signed in on." />

      <div className="max-w-[1480px] space-y-5 pb-8">
        {/* Identity card */}
        <section className="overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="h-28 bg-[#004fa2] bg-[radial-gradient(circle_at_85%_-20%,rgba(255,255,255,0.18),transparent_55%)] sm:h-32" aria-hidden="true" />
          <div className="flex flex-col gap-5 px-6 pb-6 sm:flex-row sm:items-end sm:justify-between sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="relative -mt-14 w-fit">
                <span className="block rounded-full bg-white ring-4 ring-white"><Avatar name={name} src={avatar} size="xl" /></span>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  aria-label="Change photo"
                  className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow ring-1 ring-gray-200 hover:text-[#004fa2] disabled:opacity-60 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40"
                >
                  <Camera size={16} aria-hidden="true" />
                </button>
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pickPhoto} tabIndex={-1} aria-hidden="true" />
              </div>
              <div className="min-w-0 pb-1 sm:pt-4">
                <h2 className="truncate text-2xl font-medium text-gray-900">{name}</h2>
                <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-gray-500"><Mail size={14} aria-hidden="true" />{user?.email}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Pill config={{ label: ROLE[user?.role] || 'Administrator', pill: 'bg-[#004fa2]/10 text-[#004fa2]', dot: 'bg-[#004fa2]' }} />
                  <Pill config={ACCOUNT[user?.accountStatus] || ACCOUNT.active} />
                  {user?.role !== 'super_admin' && <Pill config={KYC[user?.kycStatus] || KYC.not_submitted} />}
                </div>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3 sm:pb-1">
              <div><dt className="text-xs text-gray-400">Team</dt><dd className="mt-0.5 font-medium text-gray-900">{user?.department || 'Not set'}</dd></div>
              <div><dt className="text-xs text-gray-400">Member since</dt><dd className="mt-0.5 font-medium text-gray-900">{dateText(user?.createdAt) || '—'}</dd></div>
              <div><dt className="text-xs text-gray-400">Last sign-in</dt><dd className="mt-0.5 font-medium text-gray-900">{user?.lastLogin ? timeAgo(user.lastLogin) : '—'}</dd></div>
            </dl>
          </div>
        </section>

        <div role="tablist" aria-label="Profile sections" className="flex gap-6 border-b border-gray-200">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`-mb-px border-b-2 px-1 pb-3 text-[15px] outline-none focus-visible:text-[#004fa2] ${tab === t.id ? 'border-[#004fa2] font-medium text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'details' ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <form onSubmit={saveDetails} noValidate className="lg:col-span-8">
              <Card className="p-6 sm:p-8">
                <CardHeader title="Your details" subtitle="Shown to other admins in activity and assignments." icon={IdCard} />
                <div className="mt-2 grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="pf-first" className="text-sm font-medium text-gray-700">First name</label>
                    <input id="pf-first" value={form.firstName} onChange={set('firstName')} autoComplete="given-name" className={inputClass(errors.firstName)} aria-invalid={!!errors.firstName} />
                    {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName}</p>}
                  </div>
                  <div>
                    <label htmlFor="pf-last" className="text-sm font-medium text-gray-700">Last name</label>
                    <input id="pf-last" value={form.lastName} onChange={set('lastName')} autoComplete="family-name" className={inputClass(errors.lastName)} aria-invalid={!!errors.lastName} />
                    {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName}</p>}
                  </div>
                  <div>
                    <label htmlFor="pf-email" className="text-sm font-medium text-gray-700">Email</label>
                    <input id="pf-email" value={user?.email || ''} disabled className={inputClass()} aria-describedby="pf-email-hint" />
                    <p id="pf-email-hint" className="mt-1 flex items-center gap-1 text-xs text-gray-400"><Lock size={12} aria-hidden="true" />Used to sign in. A super admin can change it.</p>
                  </div>
                  <div>
                    <label htmlFor="pf-phone" className="text-sm font-medium text-gray-700">Phone</label>
                    <input id="pf-phone" type="tel" inputMode="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="024 000 0000" className={inputClass(errors.phone)} aria-invalid={!!errors.phone} />
                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                  </div>
                  <div>
                    <label htmlFor="pf-team" className="text-sm font-medium text-gray-700">Team</label>
                    <input id="pf-team" value={user?.department || 'Not set'} disabled className={inputClass()} aria-describedby="pf-team-hint" />
                    <p id="pf-team-hint" className="mt-1 flex items-center gap-1 text-xs text-gray-400"><Lock size={12} aria-hidden="true" />Set by a super admin on Administrators.</p>
                  </div>
                  <div>
                    <label htmlFor="pf-city" className="text-sm font-medium text-gray-700">City</label>
                    <input id="pf-city" value={form.location} onChange={set('location')} maxLength={80} autoComplete="address-level2" placeholder="Koforidua" className={inputClass()} />
                  </div>
                  <div className="sm:col-span-2">
                    <div className="flex items-baseline justify-between">
                      <label htmlFor="pf-bio" className="text-sm font-medium text-gray-700">About you</label>
                      <span className="text-xs tabular-nums text-gray-400">{form.bio.length}/300</span>
                    </div>
                    <textarea id="pf-bio" rows={4} maxLength={300} value={form.bio} onChange={set('bio')} placeholder="A line or two about your role" className={`${inputClass()} leading-relaxed`} />
                  </div>
                </div>
                <div className="mt-6 flex flex-col-reverse gap-2 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-end">
                  {dirty && <span className="mr-auto text-sm text-gray-500">You have changes that aren't saved.</span>}
                  <Button onClick={() => { setForm(saved); setErrors({}); }} disabled={!dirty || saving}>Undo changes</Button>
                  <Button type="submit" variant="primary" loading={saving} disabled={!dirty || saving}>Save details</Button>
                </div>
              </Card>
            </form>

            <div className="space-y-5 lg:col-span-4">
              <Card className="space-y-4 p-6">
                <CardHeader title="Account" icon={ShieldCheck} />
                <Field icon={Briefcase} label="Role">{ROLE[user?.role] || 'Administrator'}</Field>
                <Field icon={CalendarDays} label="Member since">{dateText(user?.createdAt) || 'Unknown'}</Field>
                <Field icon={Clock} label="Last sign-in">{dateTime(user?.lastLogin)}</Field>
                {form.location && <Field icon={MapPin} label="City">{form.location}</Field>}
                {form.phone && <Field icon={Phone} label="Phone">{form.phone}</Field>}
                {!isSuper && (
                  <Field icon={ShieldCheck} label="Access">
                    {Array.isArray(user?.permissions) && user.permissions.length ? `${user.permissions.length} sections` : 'No sections yet'}
                  </Field>
                )}
              </Card>

              {isSuper && (
                <Card className="p-6">
                  <CardHeader title="Your recent activity" icon={Clock} />
                  {activity === null ? (
                    <div className="space-y-3" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="h-10 animate-pulse rounded-2xl bg-gray-100" />)}</div>
                  ) : activity.length === 0 ? (
                    <p className="text-sm text-gray-500">Nothing recorded yet.</p>
                  ) : (
                    <ul className="space-y-3">
                      {activity.map((a) => (
                        <li key={a.id} className="flex gap-3">
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#004fa2]" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="text-sm text-gray-800">{a.description}</p>
                            <p className="text-xs text-gray-400">{timeAgo(a.timestamp || a.createdAt)}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <form onSubmit={savePassword} noValidate className="lg:col-span-6">
              <Card className="space-y-4 p-6 sm:p-8">
                <CardHeader title="Change password" subtitle="You stay signed in on this device." icon={KeyRound} />
                <PasswordField id="pw-current" label="Current password" value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} autoComplete="current-password" />
                <PasswordField id="pw-new" label="New password" value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} autoComplete="new-password" />
                <PasswordField id="pw-confirm" label="Type the new password again" value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} autoComplete="new-password" />
                <PasswordChecklist password={pw.next} confirm={pw.confirm} />
                {pwError && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{pwError}</p>}
                <div className="flex justify-end pt-1">
                  <Button type="submit" variant="primary" loading={pwBusy} disabled={pwBusy}>Change password</Button>
                </div>
              </Card>
            </form>

            <div className="space-y-5 lg:col-span-6">
              <Card className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-3">
                  <CardHeader title="Signed-in devices" subtitle="Sign out anything you don't recognise." icon={Laptop} />
                  {sessions && sessions.length > 1 && <Button variant="ghost" className="shrink-0 px-3" onClick={signOutOthers}>Sign out others</Button>}
                </div>
                {sessions === null ? (
                  <div className="space-y-3" aria-busy="true">{[0, 1].map((i) => <div key={i} className="h-14 animate-pulse rounded-2xl bg-gray-100" />)}</div>
                ) : sessionsError ? (
                  <div className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">
                    Couldn't load your devices. <button type="button" onClick={loadSessions} className="font-medium text-[#004fa2] hover:underline outline-none focus-visible:underline">Try again</button>
                  </div>
                ) : sessions.length === 0 ? (
                  <p className="text-sm text-gray-500">No devices to show.</p>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {sessions.map((s) => (
                      <li key={s.id} className="flex items-center gap-3 py-3">
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${s.current ? 'bg-[#004fa2]/10 text-[#004fa2]' : 'bg-gray-100 text-gray-500'}`}>
                          {s.phone ? <Smartphone size={18} aria-hidden="true" /> : <Laptop size={18} aria-hidden="true" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="flex items-center gap-2 text-sm font-medium text-gray-900">
                            <span className="truncate">{s.name}</span>
                            {s.current && <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">This browser</span>}
                          </p>
                          <p className="truncate text-xs text-gray-500">{[s.ipAddress, `Last active ${timeAgo(s.updatedAt)}`].filter(Boolean).join(' · ')}</p>
                        </div>
                        {!s.current && (
                          <button type="button" onClick={() => signOut(s)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-gray-500 hover:bg-red-50 hover:text-red-600 outline-none focus-visible:ring-2 focus-visible:ring-red-300">
                            <LogOut size={15} aria-hidden="true" />Sign out
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card className="p-6 sm:p-8">
                <CardHeader title="Two-step sign-in" icon={ShieldCheck} />
                <div className="flex items-center gap-3">
                  <Pill config={user?.twoFactorEnabled
                    ? { label: 'On', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' }
                    : { label: 'Off', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' }} />
                  <p className="text-sm text-gray-500">
                    {user?.twoFactorEnabled
                      ? 'You enter a code from your authenticator app when you sign in.'
                      : 'Required for every admin account - you\'ll be asked to set it up the next time you sign in.'}
                  </p>
                </div>
              </Card>

              {user?.twoFactorEnabled && (
                <Card className="p-6 sm:p-8">
                  <CardHeader 
                    title="Recovery codes" 
                    subtitle="Use if you lose access to your authenticator app"
                    icon={KeyRound} 
                  />
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {recoveryCodeCount === null ? (
                            <span className="text-gray-400">Loading...</span>
                          ) : (
                            `${recoveryCodeCount} unused ${recoveryCodeCount === 1 ? 'code' : 'codes'}`
                          )}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Each code works once. Generate new codes if you run out.
                        </p>
                      </div>
                      <Button 
                        variant="secondary" 
                        onClick={startRegenerateRecoveryCodes}
                        disabled={recoveryCodeCount === null}
                      >
                        Regenerate codes
                      </Button>
                    </div>
                    {recoveryCodeCount !== null && recoveryCodeCount === 0 && (
                      <div className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-800">
                        You have no unused recovery codes. Generate new ones to avoid being locked out.
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Verify 2FA code dialog */}
      {showVerifyDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="verify-dialog-title">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h3 id="verify-dialog-title" className="text-lg font-semibold text-gray-900">Verify it's you</h3>
            <p className="mt-2 text-sm text-gray-600">Enter your current 6-digit code to generate new recovery codes.</p>
            <form onSubmit={regenerateRecoveryCodes} className="mt-5 space-y-4">
              <div>
                <label htmlFor="verify-2fa-code" className="text-sm font-medium text-gray-700">6-digit code</label>
                <input
                  id="verify-2fa-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                  autoComplete="one-time-code"
                  placeholder="000000"
                  className={inputClass(verifyError)}
                  autoFocus
                />
                {verifyError && <p className="mt-1 text-xs text-red-600">{verifyError}</p>}
              </div>
              <div className="flex gap-2 pt-2">
                <Button 
                  type="button" 
                  onClick={() => { setShowVerifyDialog(false); setVerifyCode(''); setVerifyError(''); }}
                  disabled={recoveryCodesLoading}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  variant="primary" 
                  loading={recoveryCodesLoading}
                  disabled={verifyCode.length !== 6 || recoveryCodesLoading}
                  className="flex-1"
                >
                  Generate new codes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Recovery codes modal */}
      {showRecoveryCodes && (
        <RecoveryCodesModal 
          codes={newRecoveryCodes} 
          onClose={closeRecoveryCodesModal}
        />
      )}

    </AdminLayout>
  );
};

export default AdminProfilePage;
