/**
 * Administrators (super admin only) - C-073 redesign in the dashboard style.
 * Accounts are deactivated, never deleted. A super admin reviews the ID each admin uploads
 * (KycReviewDialog, Q-012).
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Briefcase, CalendarDays, Clock, Eye, IdCard, KeyRound, Lock, Mail, Phone, Shield, ShieldCheck, ShieldOff, ShieldX, Unlock, UserCog, UserPlus,
} from 'lucide-react';
import { fetchUsers, deactivateUser, reactivateUser } from '../../../store/slices/usersSlice';
import { openConfirmDialog, addNotification } from '../../../store/slices/uiSlice';
import { useAuth } from '../../../hooks/useAuth';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { normalizeAvatarUrl } from '../../../utils/avatar';
import { DataState, SkeletonTable } from '../../../components/states';
import AdminAccessModal from './AdminAccessModal';
import KycReviewDialog from './KycReviewDialog';
import ResetTwoFactorDialog from './ResetTwoFactorDialog';
import {
  ActionsMenu, Avatar, Button, Dialog, Field, PageHeader, Pager, Pill, SearchInput, Select, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';

const ACCOUNT = {
  active: { label: 'Active', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  pending_password: { label: 'Setting up', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  deactivated: { label: 'Deactivated', pill: 'bg-gray-100 text-gray-500', dot: 'bg-gray-400' },
};
const KYC = {
  not_submitted: { label: 'KYC not sent', pill: 'bg-gray-100 text-gray-500', dot: 'bg-gray-300' },
  pending: { label: 'KYC to review', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  verified: { label: 'KYC verified', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  rejected: { label: 'KYC rejected', pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};
const PER_PAGE = 10;

const dateText = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : null);
const loginText = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Never');
const avatarOf = (a) => normalizeAvatarUrl(a?.avatar || a?.profileImage);

const UsersPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user: me, userRole } = useAuth();
  const isSuperAdmin = ['super_admin', 'super admin'].includes(String(userRole || '').toLowerCase());
  const { items: administrators, loading, error: usersError } = useSelector((state) => state.users);

  const [accessAdmin, setAccessAdmin] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [team, setTeam] = useState('all');
  const [searchParams] = useSearchParams();
  const [kyc, setKyc] = useState(() => (KYC[searchParams.get('kyc')] ? searchParams.get('kyc') : 'all'));
  const [kycAdmin, setKycAdmin] = useState(null);
  const [resetAdmin, setResetAdmin] = useState(null);
  const [page, setPage] = useState(1);

  const reload = () => dispatch(fetchUsers({ page: 1, limit: 50 }));
  useEffect(() => { dispatch(fetchUsers({ page: 1, limit: 50 })); }, [dispatch]);

  const admins = useMemo(() => administrators.filter((a) => a.role !== 'super_admin'), [administrators]);
  // Another super admin can be locked out too, so they can be helped from here (C-100)
  const otherSupers = useMemo(() => administrators.filter((a) => a.role === 'super_admin' && a.id !== me?.id && a.twoFactorEnabled), [administrators, me?.id]);
  const teams = useMemo(() => [...new Set(admins.map((a) => a.department).filter(Boolean))].sort(), [admins]);

  const stats = useMemo(() => ({
    total: admins.length,
    active: admins.filter((a) => a.accountStatus === 'active').length,
    setup: admins.filter((a) => a.accountStatus === 'pending_password').length,
    deactivated: admins.filter((a) => a.accountStatus === 'deactivated').length,
    kycPending: admins.filter((a) => a.kycStatus === 'pending').length,
    kycVerified: admins.filter((a) => a.kycStatus === 'verified').length,
  }), [admins]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return admins
      .filter((a) => status === 'all' || a.accountStatus === status)
      .filter((a) => team === 'all' || a.department === team)
      .filter((a) => kyc === 'all' || (a.kycStatus || 'not_submitted') === kyc)
      .filter((a) => !q || [a.name, a.email, a.department].some((v) => String(v || '').toLowerCase().includes(q)));
  }, [admins, search, status, team, kyc]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const filtersOn = search || status !== 'all' || team !== 'all' || kyc !== 'all';
  const resetFilters = () => { setSearch(''); setStatus('all'); setTeam('all'); setKyc('all'); setPage(1); };

  if (!isSuperAdmin) {
    return (
      <AdminLayout>
        <div className="bg-white rounded-3xl px-6 py-14 text-center max-w-xl">
          <Shield className="mx-auto text-gray-300" size={36} aria-hidden="true" />
          <p className="mt-3 font-medium text-gray-900">Super admin only</p>
          <p className="text-sm text-gray-500 mt-1">Only a super admin can manage administrator accounts.</p>
        </div>
      </AdminLayout>
    );
  }

  const deactivate = (admin) => {
    dispatch(openConfirmDialog({
      title: 'Deactivate administrator',
      message: `Deactivate ${admin.name}? They lose access straight away. The account is kept (never deleted) and can be reactivated later.`,
      isDangerous: true,
      onConfirm: async () => {
        try {
          await dispatch(deactivateUser(admin.id)).unwrap();
          dispatch(addNotification({ type: 'success', message: `${admin.name} has been deactivated` }));
          setSelected(null);
        } catch (err) {
          dispatch(addNotification({ type: 'error', message: err || `Couldn't deactivate ${admin.name}` }));
        }
      },
    }));
  };

  const reactivate = (admin) => {
    dispatch(openConfirmDialog({
      title: 'Reactivate administrator',
      message: `Reactivate ${admin.name}? They get their previous access back.`,
      onConfirm: async () => {
        try {
          await dispatch(reactivateUser(admin.id)).unwrap();
          dispatch(addNotification({ type: 'success', message: `${admin.name} has been reactivated` }));
          setSelected(null);
        } catch (err) {
          dispatch(addNotification({ type: 'error', message: err || `Couldn't reactivate ${admin.name}` }));
        }
      },
    }));
  };

  const menu = (a) => {
    const off = a.accountStatus === 'deactivated';
    return [
      { label: 'View profile', icon: Eye, onClick: () => setSelected(a) },
      a.kycStatus && a.kycStatus !== 'not_submitted' && { label: a.kycStatus === 'pending' ? 'Review ID' : 'View ID', icon: IdCard, onClick: () => setKycAdmin(a) },
      !off && { label: 'Access', icon: ShieldCheck, onClick: () => setAccessAdmin(a) },
      a.twoFactorEnabled && { label: 'Reset two-factor', icon: ShieldOff, onClick: () => setResetAdmin(a) },
      { label: 'Edit details', icon: UserCog, onClick: () => navigate(`/admin/users/edit/${a.id}`) },
      off
        ? { label: 'Reactivate', icon: Unlock, onClick: () => reactivate(a) }
        : { label: 'Deactivate', icon: Lock, danger: true, onClick: () => deactivate(a) },
    ];
  };

  const sel = selected && admins.find((a) => a.id === selected.id) ? admins.find((a) => a.id === selected.id) : selected;

  return (
    <AdminLayout>
      <PageHeader
        title="Administrators"
        subtitle="Staff accounts, their teams and what each one can open."
        actions={<Button variant="primary" icon={UserPlus} onClick={() => navigate('/admin/users/new')}>Add administrator</Button>}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        {!loading && admins.length > 0 && (
          <StatRow items={[
            { label: 'Administrators', value: stats.total, sub: `${teams.length} teams` },
            { label: 'Active', value: stats.active, sub: 'Can sign in now', onClick: () => { setStatus(status === 'active' ? 'all' : 'active'); setPage(1); }, active: status === 'active' },
            { label: 'Setting up', value: stats.setup, sub: 'Must change their password', onClick: () => { setStatus(status === 'pending_password' ? 'all' : 'pending_password'); setPage(1); }, active: status === 'pending_password' },
            { label: 'Deactivated', value: stats.deactivated, sub: 'Kept for the audit trail', onClick: () => { setStatus(status === 'deactivated' ? 'all' : 'deactivated'); setPage(1); }, active: status === 'deactivated' },
          ]} />
        )}

        <Toolbar>
          <Tabs
            label="Filter by account status"
            value={status}
            onChange={(v) => { setStatus(v); setPage(1); }}
            items={[
              { value: 'all', label: 'All', count: stats.total },
              { value: 'active', label: 'Active', count: stats.active },
              { value: 'pending_password', label: 'Setting up', count: stats.setup },
              { value: 'deactivated', label: 'Deactivated', count: stats.deactivated },
            ]}
          />
          <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search name, email, team…" />
            <Select label="Team" value={team} onChange={(v) => { setTeam(v); setPage(1); }} options={[{ value: 'all', label: 'All teams' }, ...teams.map((t) => ({ value: t, label: t }))]} />
            <Select label="KYC" value={kyc} onChange={(v) => { setKyc(v); setPage(1); }} options={[{ value: 'all', label: 'Any KYC' }, ...Object.entries(KYC).map(([value, k]) => ({ value, label: k.label }))]} />
            {filtersOn && <Button variant="ghost" onClick={resetFilters} className="px-3">Clear</Button>}
          </div>
        </Toolbar>

        <DataState
          loading={loading}
          error={administrators.length === 0 ? usersError : null}
          isEmpty={rows.length === 0}
          onRetry={reload}
          skeleton={<SkeletonTable />}
          empty={admins.length > 0
            ? { message: 'No administrators match these filters.', actionLabel: 'Clear filters', onAction: resetFilters }
            : { message: 'No administrators yet.', actionLabel: 'Add administrator', onAction: () => navigate('/admin/users/new') }}
        >
          <section className="bg-white rounded-3xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-400">
                    <th className="px-5 py-3 font-medium">Administrator</th>
                    <th className="px-5 py-3 font-medium">Team</th>
                    <th className="px-5 py-3 font-medium">Account</th>
                    <th className="px-5 py-3 font-medium">KYC</th>
                    <th className="px-5 py-3 font-medium">Last sign-in</th>
                    <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((a) => {
                    const off = a.accountStatus === 'deactivated';
                    return (
                      <tr key={a.id} className="border-t border-gray-100 hover:bg-gray-50/70">
                        <td className="px-5 py-3.5">
                          <button type="button" onClick={() => setSelected(a)} className="flex items-center gap-3 min-w-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 rounded-xl">
                            <Avatar name={a.name} src={avatarOf(a)} muted={off} />
                            <span className="min-w-0">
                              <span className={`block font-medium truncate max-w-[260px] ${off ? 'text-gray-400' : 'text-gray-900'}`}>{a.name}</span>
                              <span className="block text-xs text-gray-500 truncate max-w-[260px]">{a.email}</span>
                            </span>
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-gray-700">{a.department || <span className="text-gray-400">No team</span>}</td>
                        <td className="px-5 py-3.5"><Pill config={ACCOUNT[a.accountStatus] || ACCOUNT.active} /></td>
                        <td className="px-5 py-3.5"><Pill config={KYC[a.kycStatus] || KYC.not_submitted} /></td>
                        <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">{loginText(a.lastLogin || a.lastLoginAt)}</td>
                        <td className="px-5 py-3.5"><div className="flex justify-end"><ActionsMenu items={menu(a)} label={`Actions for ${a.name}`} /></div></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <ul className="lg:hidden divide-y divide-gray-100">
              {rows.map((a) => (
                <li key={a.id} className="flex items-start gap-3 p-4">
                  <Avatar name={a.name} src={avatarOf(a)} muted={a.accountStatus === 'deactivated'} />
                  <button type="button" onClick={() => setSelected(a)} className="min-w-0 flex-1 text-left">
                    <span className="block font-medium text-gray-900 truncate">{a.name}</span>
                    <span className="block text-xs text-gray-500 truncate">{a.email}</span>
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      <Pill config={ACCOUNT[a.accountStatus] || ACCOUNT.active} />
                      {a.department && <span className="rounded-full border border-gray-200 px-2.5 py-1 text-xs text-gray-600">{a.department}</span>}
                    </span>
                  </button>
                  <ActionsMenu items={menu(a)} label={`Actions for ${a.name}`} />
                </li>
              ))}
            </ul>

            <div className="border-t border-gray-100 px-5 py-4">
              <Pager page={current} total={filtered.length} perPage={PER_PAGE} onPage={setPage} />
            </div>
          </section>
        </DataState>

        {otherSupers.length > 0 && (
          <section className="bg-white rounded-3xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5" aria-labelledby="other-supers">
            <h2 id="other-supers" className="font-medium text-gray-900">Other super admins</h2>
            <p className="text-sm text-gray-500">If one of them loses their phone and recovery codes, reset their two-factor sign-in here.</p>
            <ul className="mt-3 divide-y divide-gray-100">
              {otherSupers.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
                  <Avatar name={a.name} src={avatarOf(a)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-gray-900">{a.name}</span>
                    <span className="block truncate text-xs text-gray-500">{a.email}</span>
                  </span>
                  <Button variant="ghost" icon={ShieldOff} onClick={() => setResetAdmin(a)}>Reset two-factor</Button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {kycAdmin && (
        <KycReviewDialog
          admin={kycAdmin}
          onClose={() => setKycAdmin(null)}
          onDone={(decision) => {
            dispatch(addNotification({ type: 'success', message: decision === 'verified' ? `${kycAdmin.name}'s ID is verified` : `${kycAdmin.name}'s ID was rejected` }));
            reload();
          }}
        />
      )}

      {resetAdmin && (
        <ResetTwoFactorDialog
          admin={resetAdmin}
          onClose={() => setResetAdmin(null)}
          onDone={() => {
            dispatch(addNotification({ type: 'success', message: `${resetAdmin.name} will set up a new phone at their next sign-in` }));
            reload();
          }}
        />
      )}

      {accessAdmin && (
        <AdminAccessModal admin={accessAdmin} onClose={() => setAccessAdmin(null)} onSaved={reload} />
      )}

      <Dialog open={!!sel} onClose={() => setSelected(null)} labelledBy="admin-profile-title">
        {sel && (() => {
          const off = sel.accountStatus === 'deactivated';
          return (
            <>
              <div className="bg-[#004fa2] px-6 pt-8 pb-6 text-white rounded-t-[28px]">
                <div className="flex items-center gap-4">
                  <span className="rounded-full ring-4 ring-white/20"><Avatar name={sel.name} src={avatarOf(sel)} size="xl" muted={off} onBlue={!off} /></span>
                  <div className="min-w-0 pr-10">
                    <h2 id="admin-profile-title" className="text-2xl font-medium truncate">{sel.name}</h2>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-white/70 truncate"><Mail size={14} aria-hidden="true" />{sel.email}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <Pill config={ACCOUNT[sel.accountStatus] || ACCOUNT.active} className="bg-white" />
                      <Pill config={KYC[sel.kycStatus] || KYC.not_submitted} className="bg-white" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                  <Field icon={Briefcase} label="Team">{sel.department || 'No team yet'}</Field>
                  <Field icon={Phone} label="Phone">{sel.phone || 'Not added yet'}</Field>
                  <Field icon={CalendarDays} label="Account created">{dateText(sel.createdAt) || 'Unknown'}</Field>
                  <Field icon={Clock} label="Last sign-in">{loginText(sel.lastLogin || sel.lastLoginAt)}</Field>
                  <Field icon={ShieldCheck} label="Access">
                    {Array.isArray(sel.permissions) && sel.permissions.length ? `${sel.permissions.length} sections` : 'No sections yet'}
                  </Field>
                  <Field icon={Shield} label="Role">Administrator</Field>
                </div>

                {sel.accountStatus === 'pending_password' && (
                  <p className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
                    <KeyRound size={18} className="shrink-0" aria-hidden="true" />
                    They have to set their own password the next time they sign in.
                  </p>
                )}
                {off && (
                  <p className="flex gap-3 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">
                    <ShieldX size={18} className="shrink-0 text-gray-400" aria-hidden="true" />
                    <span>
                      Access removed{sel.deactivatedAt ? ` on ${dateText(sel.deactivatedAt)}` : ''}.
                      {sel.deactivationReason && <span className="block mt-1 text-gray-500">Reason: {sel.deactivationReason}</span>}
                    </span>
                  </p>
                )}
                {sel.twoFactorEnabled && (
                  <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">
                    <ShieldCheck size={18} className="shrink-0" aria-hidden="true" />
                    <span className="flex-1">Two-factor sign-in is on.</span>
                    <Button onClick={() => { setResetAdmin(sel); setSelected(null); }}>Reset</Button>
                  </div>
                )}
                {sel.kycStatus && sel.kycStatus !== 'not_submitted' && (
                  <div className={`flex items-center gap-3 rounded-2xl p-4 text-sm ${sel.kycStatus === 'pending' ? 'bg-amber-50 text-amber-800' : 'bg-gray-50 text-gray-700'}`}>
                    <IdCard size={18} className="shrink-0" aria-hidden="true" />
                    <span className="flex-1">{sel.kycStatus === 'pending' ? 'They uploaded an ID. It needs a decision.' : `ID ${KYC[sel.kycStatus]?.label.replace('KYC ', '') || 'sent'}.`}</span>
                    <Button variant={sel.kycStatus === 'pending' ? 'primary' : 'secondary'} onClick={() => { setKycAdmin(sel); setSelected(null); }}>
                      {sel.kycStatus === 'pending' ? 'Review ID' : 'View ID'}
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-2 border-t border-gray-100 p-5 sm:justify-end">
                {off
                  ? <Button variant="primary" icon={Unlock} onClick={() => reactivate(sel)}>Reactivate</Button>
                  : <Button variant="danger" icon={Lock} onClick={() => deactivate(sel)}>Deactivate</Button>}
                {!off && <Button icon={ShieldCheck} onClick={() => { setAccessAdmin(sel); setSelected(null); }}>Access</Button>}
                <Button icon={UserCog} onClick={() => navigate(`/admin/users/edit/${sel.id}`)}>Edit details</Button>
              </div>
            </>
          );
        })()}
      </Dialog>
    </AdminLayout>
  );
};

export default UsersPage;
