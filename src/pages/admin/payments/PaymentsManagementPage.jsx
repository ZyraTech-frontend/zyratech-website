/**
 * Payments (admin) - C-075 redesign in the dashboard style.
 * Totals come from the API (GET /admin/analytics/dashboard and a count per status), not from the
 * rows on screen. Same list, export, receipt and refund calls as before; the refund reason is now
 * asked in a dialog instead of the browser's prompt().
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Ban, Download, Eye, Receipt, RefreshCcw, RotateCcw } from 'lucide-react';
import { addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { useAuth } from '../../../hooks/useAuth';
import { canAccessFeature, isSuperAdmin, checkPermissionAndShowError } from '../../../utils/permissionHelper';
import paymentService from '../../../services/paymentService';
import dashboardService from '../../../services/dashboardService';
import { DataState, SkeletonTable } from '../../../components/states';
import {
  ActionsMenu, Avatar, Button, PageHeader, Pager, Pill, SearchInput, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import RefundDialog from '../../../components/admin/payments/RefundDialog';
import NoRefundDialog from '../../../components/admin/payments/NoRefundDialog';
import { MONEY_CHANGED } from '../../../hooks/useMoneyAlerts';
import { formatGHS, splitMoney } from '../../../utils/dashboardOverview';

const PER_PAGE = 20;
const STATUS = {
  completed: { label: 'Paid', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  pending: { label: 'Pending', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  failed: { label: 'Failed', pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
  refunding: { label: 'Refunding', pill: 'bg-violet-50 text-violet-700', dot: 'bg-violet-500' },
  refunded: { label: 'Refunded', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
};
const METHOD = { mobile_money: 'Mobile Money', card: 'Card', bank: 'Bank transfer', bank_transfer: 'Bank transfer', ussd: 'USSD' };
const REFUND_DUE = { label: 'Refund needed', pill: 'bg-red-50 text-red-700', dot: 'bg-red-600' };
const pillOf = (p) => (p.refundDue ? REFUND_DUE : STATUS[p.status] || STATUS.pending);
const COUNTED = ['refund_due', 'completed', 'pending', 'failed', 'refunded'];

const when = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
const titleOf = (p) => p.courseTitle || p.projectTitle || p.description || 'Payment';
const kindOf = (p) => (p.paymentType === 'project' || (!p.courseTitle && p.projectTitle) ? 'Project' : 'Course');

const BigMoney = ({ value, failed }) => {
  if (failed) return <p className="mt-2 text-4xl font-medium tracking-tight">—</p>;
  const { whole, cents } = splitMoney(value);
  return (
    <p className="mt-2 text-4xl font-medium tracking-tight tabular-nums">
      <span className="mr-1 text-xl text-white/60">GHS</span>{whole}<span className="text-white/50">{cents}</span>
    </p>
  );
};

const PaymentsManagementPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userPermissions, userRole } = useAuth();
  const allowed = isSuperAdmin(userRole) || canAccessFeature(userPermissions, userRole, 'transactions');

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || ''; // in the address, so the alerts can open "Refund needed"
  const [shown, setShown] = useState(status);
  if (shown !== status) { setShown(status); setPage(1); } // also when an alert changed the filter
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [counts, setCounts] = useState({});
  const [summary, setSummary] = useState(null);
  const [refunding, setRefunding] = useState(null);
  const [declining, setDeclining] = useState(null);
  const [savingRefund, setSavingRefund] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Wait until typing stops before searching on the server.
  useEffect(() => {
    const t = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const loadRows = useCallback(async () => {
    if (!allowed) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const params = { page, limit: PER_PAGE, ...(status && { status }), ...(query && { search: query }) };
      const response = await paymentService.getTransactions(params);
      setRows(response?.data?.data || []);
      setTotal(response?.data?.pagination?.total ?? 0);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [allowed, page, status, query]);

  const loadTotals = useCallback(async () => {
    if (!allowed) return;
    const [analytics, ...perStatus] = await Promise.all([
      dashboardService.getAnalyticsDashboard(),
      paymentService.getTransactions({ page: 1, limit: 1 }).catch(() => null),
      ...COUNTED.map((s) => paymentService.getTransactions({ page: 1, limit: 1, status: s }).catch(() => null)),
    ]);
    const [all, ...rest] = perStatus;
    const c = { all: all?.data?.pagination?.total };
    COUNTED.forEach((s, i) => { c[s] = rest[i]?.data?.pagination?.total; });
    setCounts(c);
    setSummary(analytics);
  }, [allowed]);

  useEffect(() => { loadRows(); }, [loadRows]);
  useEffect(() => { loadTotals(); }, [loadTotals]);
  // Someone just paid, was rejected or was refunded (C-141)
  useEffect(() => {
    const again = () => { loadRows(); loadTotals(); };
    window.addEventListener(MONEY_CHANGED, again);
    return () => window.removeEventListener(MONEY_CHANGED, again);
  }, [loadRows, loadTotals]);

  if (!allowed) {
    return (
      <AdminLayout>
        <div className="bg-white rounded-3xl px-6 py-14 text-center max-w-xl">
          <p className="font-medium text-gray-900">No access to payments</p>
          <p className="text-sm text-gray-500 mt-1">Ask a super admin to give you the Payments permission.</p>
        </div>
      </AdminLayout>
    );
  }

  const guard = () => {
    if (allowed) return true;
    checkPermissionAndShowError(userPermissions, userRole, 'transactions', dispatch, 'payments', 'CAO');
    return false;
  };

  const exportCsv = async () => {
    if (!guard()) return;
    setExporting(true);
    try {
      await paymentService.exportTransactionsCSV({ ...(status && { status }), ...(query && { search: query }) });
      dispatch(addNotification({ type: 'success', message: 'Payments exported' }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: err.response?.data?.message || "Couldn't export the payments" }));
    } finally {
      setExporting(false);
    }
  };

  const receipt = async (p) => {
    if (!guard()) return;
    try {
      await paymentService.downloadReceipt(p.reference);
      dispatch(addNotification({ type: 'success', message: 'Receipt downloaded' }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: err.response?.data?.message || "Couldn't download the receipt" }));
    }
  };

  const refund = async (reason) => {
    const p = refunding;
    setSavingRefund(true);
    try {
      const result = await paymentService.refundPayment(p.reference, { reason: reason || 'Refund requested by admin' });
      dispatch(addNotification({ type: 'success', message: result.message || 'Refund sent. The customer has been told.' }));
      setRefunding(null);
      window.dispatchEvent(new CustomEvent(MONEY_CHANGED)); // loads this list and the bell again
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: err.userMessage || "Couldn't refund the payment. Please try again." }));
    } finally {
      setSavingRefund(false);
    }
  };

  const menu = (p) => [
    { label: 'Open payment', icon: Eye, onClick: () => navigate(`/admin/payments/${p.reference}`) },
    ['completed', 'refunding', 'refunded'].includes(p.status) && { label: 'Download receipt', icon: Receipt, onClick: () => receipt(p) },
    p.status === 'completed' && { label: 'Refund', icon: RotateCcw, danger: true, onClick: () => guard() && setRefunding(p) },
    p.refundDue && { label: 'No refund', icon: Ban, onClick: () => guard() && setDeclining(p) },
  ];

  const pick = (s) => { setSearchParams(s ? { status: s } : {}, { replace: true }); setPage(1); };
  const bySource = summary?.revenueBySource || {};
  const successRate = counts.all ? Math.round(((counts.completed || 0) / counts.all) * 100) : null;
  const filtersOn = status || query;

  return (
    <AdminLayout>
      <PageHeader
        title="Payments"
        subtitle="Course and project payments made through Paystack."
        actions={<Button icon={Download} loading={exporting} onClick={exportCsv}>Export CSV</Button>}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          <section className="rounded-3xl bg-[#004fa2] p-5 text-white xl:col-span-2">
            <p className="text-sm text-white/70">Total received</p>
            <BigMoney value={summary?.totalRevenue || 0} failed={!summary || summary.failed} />
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-white/70">
              {summary && !summary.failed ? (
                <>
                  <span>Courses {formatGHS(bySource.training || 0)}</span>
                  <span>Projects {formatGHS(bySource.projects || 0)}</span>
                </>
              ) : <span>{summary ? "Couldn't load the totals" : 'Loading totals…'}</span>}
            </div>
          </section>
          <button type="button" onClick={() => pick(status === 'completed' ? '' : 'completed')} aria-pressed={status === 'completed'}
            className={`rounded-3xl bg-white p-5 text-left shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 ${status === 'completed' ? 'ring-2 ring-[#004fa2]/40' : ''}`}>
            <p className="text-sm text-gray-500">Paid</p>
            <p className="mt-2 text-4xl font-medium tabular-nums text-gray-900">{counts.completed ?? '—'}</p>
            <p className="mt-1 text-xs text-gray-400">{successRate !== null ? `${successRate}% of all payments` : ' '}</p>
          </button>
          <button type="button" onClick={() => pick(status === 'pending' ? '' : 'pending')} aria-pressed={status === 'pending'}
            className={`rounded-3xl bg-white p-5 text-left shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 ${status === 'pending' ? 'ring-2 ring-[#004fa2]/40' : ''}`}>
            <p className="text-sm text-gray-500">Not finished</p>
            <p className="mt-2 text-4xl font-medium tabular-nums text-gray-900">{counts.pending ?? '—'}</p>
            <p className="mt-1 text-xs text-gray-400">Started but not paid · {counts.failed ?? '—'} failed · {counts.refunded ?? '—'} refunded</p>
          </button>
        </div>

        {counts.refund_due > 0 && status !== 'refund_due' && (
          <section className="flex flex-col gap-3 rounded-3xl bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-red-800">{counts.refund_due === 1 ? '1 refund to send' : `${counts.refund_due} refunds to send`}</p>
              <p className="mt-0.5 text-sm text-red-700">{counts.refund_due === 1 ? 'Someone was' : 'These people were'} rejected after paying. Refund the money, or choose No refund.</p>
            </div>
            <Button icon={RotateCcw} onClick={() => pick('refund_due')}>Show {counts.refund_due === 1 ? 'it' : 'them'}</Button>
          </section>
        )}

        <Toolbar>
          <Tabs
            label="Filter by status"
            value={status}
            onChange={pick}
            items={[
              { value: '', label: 'All', count: counts.all },
              { value: 'refund_due', label: 'Refund needed', count: counts.refund_due },
              { value: 'completed', label: 'Paid', count: counts.completed },
              { value: 'pending', label: 'Pending', count: counts.pending },
              { value: 'failed', label: 'Failed', count: counts.failed },
              { value: 'refunded', label: 'Refunded', count: counts.refunded },
            ]}
          />
          <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
            <SearchInput value={search} onChange={setSearch} placeholder="Search reference, name or email…" />
            {filtersOn && <Button variant="ghost" className="px-3" onClick={() => { setSearch(''); setQuery(''); pick(''); }}>Clear</Button>}
            <Button icon={RefreshCcw} onClick={() => { loadRows(); loadTotals(); }} className="px-3"><span className="sr-only">Refresh</span></Button>
          </div>
        </Toolbar>

        <DataState
          loading={loading && rows.length === 0}
          error={error}
          isEmpty={!loading && rows.length === 0}
          onRetry={loadRows}
          skeleton={<SkeletonTable />}
          empty={status === 'refund_due' && !query
            ? { message: 'No refunds to send. Every rejected person who paid has been dealt with.', actionLabel: 'Show all payments', onAction: () => pick('') }
            : filtersOn
            ? { message: 'No payments match these filters.', actionLabel: 'Clear filters', onAction: () => { setSearch(''); setQuery(''); pick(''); } }
            : { message: 'No payments yet. Course and project payments will appear here.' }}
        >
          <section className={`bg-white rounded-3xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden transition-opacity ${loading ? 'opacity-60' : ''}`} aria-busy={loading}>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-400">
                    <th className="px-5 py-3 font-medium">Payer</th>
                    <th className="px-5 py-3 font-medium">For</th>
                    <th className="px-5 py-3 font-medium">Method</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium text-right">Amount</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.reference} className="border-t border-gray-100 hover:bg-gray-50/70">
                      <td className="px-5 py-3.5">
                        <Link to={`/admin/payments/${p.reference}`} className="flex items-center gap-3 min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 rounded-xl">
                          <Avatar name={p.studentName} />
                          <span className="min-w-0">
                            <span className="block font-medium text-gray-900 truncate max-w-[220px]">{p.studentName || 'Unknown'}</span>
                            <span className="block text-xs text-gray-500 truncate max-w-[220px]">{p.studentEmail}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-gray-900 truncate max-w-[280px]">{titleOf(p)}</p>
                        <p className="text-xs text-gray-500">{kindOf(p)} · <span className="font-mono">{p.reference}</span></p>
                      </td>
                      <td className="px-5 py-3.5 text-gray-600">{METHOD[p.paymentMethod] || '—'}</td>
                      <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">{when(p.paidAt || p.createdAt)}</td>
                      <td className={`px-5 py-3.5 text-right tabular-nums font-medium whitespace-nowrap ${p.status === 'refunded' ? 'text-gray-400 line-through' : p.status === 'failed' ? 'text-gray-400' : 'text-gray-900'}`}>
                        {formatGHS(p.amount)}
                      </td>
                      <td className="px-5 py-3.5"><Pill config={pillOf(p)} /></td>
                      <td className="px-5 py-3.5"><div className="flex justify-end"><ActionsMenu items={menu(p)} label={`Actions for ${p.reference}`} /></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="lg:hidden divide-y divide-gray-100">
              {rows.map((p) => (
                <li key={p.reference} className="flex items-start gap-3 p-4">
                  <Avatar name={p.studentName} />
                  <Link to={`/admin/payments/${p.reference}`} className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-medium text-gray-900 truncate">{p.studentName || 'Unknown'}</span>
                      <span className={`shrink-0 tabular-nums font-medium ${p.status === 'refunded' ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{formatGHS(p.amount)}</span>
                    </span>
                    <span className="block text-xs text-gray-500 truncate">{titleOf(p)}</span>
                    <span className="mt-2 flex flex-wrap items-center gap-2">
                      <Pill config={pillOf(p)} />
                      <span className="text-xs text-gray-400">{when(p.paidAt || p.createdAt)}</span>
                    </span>
                  </Link>
                  <ActionsMenu items={menu(p)} label={`Actions for ${p.reference}`} />
                </li>
              ))}
            </ul>

            <div className="border-t border-gray-100 px-5 py-4">
              <Pager page={page} total={total} perPage={PER_PAGE} onPage={setPage} />
            </div>
          </section>
        </DataState>
      </div>

      {declining && <NoRefundDialog payment={declining} onClose={() => setDeclining(null)} onSaved={() => navigate(`/admin/payments/${declining.reference}`, { state: { write: true } })} />}
      {refunding && <RefundDialog payment={refunding} saving={savingRefund} onCancel={() => setRefunding(null)} onConfirm={refund} />}
    </AdminLayout>
  );
};

export default PaymentsManagementPage;
