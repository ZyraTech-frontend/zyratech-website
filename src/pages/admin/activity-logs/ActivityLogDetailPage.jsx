/**
 * Activity log details (admin) - C-073 redesign in the dashboard style.
 * Five states: loading (delayed skeleton), error (Try again), not found, populated, offline (global banner).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import {
  CalendarClock, Check, Copy, Cpu, ExternalLink, FileText, Globe, Hash, MapPin, Monitor, SearchX, User, Wifi,
} from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import activityLogService from '../../../services/activityLogService';
import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import {
  Avatar, BackLink, Button, CopyChip, Field, PageHeader,
} from '../../../components/admin/ui/AdminKit';
import { TONES, typeOf } from '../../../components/admin/activity/activityConfig';
import { browserOf, changeRows, deviceOf, nameOf, networkOf, osOf, placeOf, timeAgo, whereOf } from '../../../utils/activityLogView';

const fullTime = (d) => new Date(d).toLocaleString('en-GB', {
  weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit',
});
const pretty = (s) => String(s || '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ').toLowerCase().replace(/^\w/, (x) => x.toUpperCase());

const ActivityLogDetailPage = () => {
  const { logId } = useParams();
  const [log, setLog] = useState(null);
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setLoadError(null);
    setLoading(true);
    try {
      setLog(await activityLogService.getLog(logId));
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [logId]);

  useEffect(() => { load(); }, [load]);

  const back = <BackLink to={location.state?.from || '/admin/activity-logs'} label="Activity logs" />;

  if (loading) return <AdminLayout><div className="max-w-[1480px] space-y-5">{back}<DelayedSkeleton><SkeletonDetail /></DelayedSkeleton></div></AdminLayout>;
  if (loadError) return <AdminLayout><div className="max-w-[1480px] space-y-5">{back}<div className="bg-white rounded-3xl"><ErrorState error={loadError} onRetry={load} /></div></div></AdminLayout>;
  if (!log) {
    return (
      <AdminLayout>
        <div className="max-w-[1480px] space-y-5">
          {back}
          <div className="bg-white rounded-3xl px-6 py-14 text-center">
            <SearchX className="mx-auto text-gray-300" size={36} aria-hidden="true" />
            <p className="mt-3 font-medium text-gray-900">Event not found</p>
            <p className="text-sm text-gray-500 mt-1">Check the link, or find it in the list.</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const t = typeOf(log);
  const Icon = t.icon;
  const bad = log.severity === 'error' || log.type === 'login_failed';
  const changes = changeRows(log.details?.changes);
  const where = whereOf(log);
  const copyJson = async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(log, null, 2)); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* blocked */ }
  };

  return (
    <AdminLayout>
      <PageHeader
        back={back}
        eyebrow={(
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${TONES[bad ? 'red' : t.tone]}`}>
            <Icon size={13} aria-hidden="true" /> {t.label}
          </span>
        )}
        title={log.description}
        subtitle={`${fullTime(log.timestamp)} · ${timeAgo(log.timestamp)}`}
        actions={<Button icon={copied ? Check : Copy} onClick={copyJson}>{copied ? 'Copied' : 'Copy as JSON'}</Button>}
      />

      <div className="max-w-[1480px] grid grid-cols-1 lg:grid-cols-12 gap-5 pb-8">
        <div className="lg:col-span-8 space-y-5">
          <Card className="p-6">
            <CardHeader title="What happened" icon={FileText} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
              <Field label="Action">{pretty(log.metadata?.action) || t.label}</Field>
              <Field label="Record type">{pretty(log.metadata?.entity) || '—'}</Field>
              <Field label="Result">{bad ? 'Failed' : 'Done'}</Field>
              <Field label="When">{fullTime(log.timestamp)}</Field>
            </div>
            {log.metadata?.errorMessage && (
              <p className="mt-5 rounded-2xl bg-red-50 p-4 text-sm text-red-700">{log.metadata.errorMessage}</p>
            )}
            {changes.length > 0 && (
              <div className="mt-6">
                <p className="text-xs text-gray-500">Details</p>
                <dl className="mt-2 divide-y divide-gray-100 rounded-2xl bg-gray-50 px-4">
                  {changes.map((r) => (
                    <div key={r.label} className="flex flex-col sm:flex-row sm:justify-between gap-1 py-3 text-sm">
                      <dt className="text-gray-500">{r.label}</dt>
                      <dd className="font-medium text-gray-900 break-all sm:text-right sm:max-w-[70%]">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <CardHeader title="Location" subtitle="Where the person's device said it was" icon={MapPin} />
            {where || placeOf(log) ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                  <Field label="Nearest town">{log.city || 'Unknown'}</Field>
                  <Field label="Region">{log.region || 'Unknown'}</Field>
                  <Field label="Country">{log.country || 'Unknown'}</Field>
                  <Field label="Exact spot">{where ? <CopyChip value={where.coordinates} label="Copy coordinates" /> : 'Not kept after 90 days'}</Field>
                  {where?.accuracy && <Field label="Accuracy">{where.accuracy}{where.age && <span className="block text-xs font-normal text-gray-500">{where.age}</span>}</Field>}
                </div>
                {where?.rough && <p className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">This is a rough location. The device had no GPS or Wi-Fi to place itself more exactly.</p>}
                {where && <a href={where.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-[#004fa2] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
                  Open in Google Maps<ExternalLink size={14} aria-hidden="true" />
                </a>}
              </>
            ) : (
              <p className="text-sm text-gray-500">No location was recorded for this action.</p>
            )}
            <p className="mt-5 text-xs text-gray-400">
              Place names: <a className="underline" href="https://www.geonames.org" target="_blank" rel="noopener noreferrer">GeoNames</a> · Networks: <a className="underline" href="https://db-ip.com" target="_blank" rel="noopener noreferrer">IP Geolocation by DB-IP</a>
            </p>
          </Card>

          <Card className="p-6">
            <CardHeader title="Device and network" subtitle="Where the action came from" icon={Monitor} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
              <Field icon={Cpu} label="Device">{deviceOf(log) || 'Unknown'}</Field>
              <Field icon={Monitor} label="System">{osOf(log) || 'Unknown'}</Field>
              <Field icon={Globe} label="Browser">{browserOf(log) || 'Unknown'}</Field>
              <Field icon={Wifi} label="Network">{networkOf(log) || 'Unknown'}</Field>
              <Field icon={Globe} label="IP address">{log.ipAddress ? <CopyChip value={log.ipAddress} label="Copy IP address" /> : 'Unknown'}</Field>
            </div>
            {log.details?.userAgent && (
              <details className="mt-5 rounded-2xl bg-gray-50 px-4 py-3 text-sm">
                <summary className="cursor-pointer text-gray-600 outline-none focus-visible:underline">Full browser string</summary>
                <p className="mt-2 break-all font-mono text-xs text-gray-500">{log.details.userAgent}</p>
              </details>
            )}
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <Card className="p-6">
            <p className="flex items-center gap-1.5 text-xs text-gray-500"><User size={13} aria-hidden="true" />{log.type === 'login_failed' ? 'Account tried' : ['AUTO_DEACTIVATE_ADMIN', 'FAILED_SIGN_IN_ALERT'].includes(log.metadata?.action) ? 'Account' : 'Done by'}</p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar name={nameOf(log)} src={log.user?.avatar} size="lg" />
              <div className="min-w-0">
                <p className="font-medium text-gray-900 truncate">{nameOf(log)}</p>
                {log.user?.email && <p className="text-sm text-gray-500 truncate">{log.user.email}</p>}
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <Field icon={Hash} label="Event ID"><CopyChip value={log.id} label="Copy event ID" /></Field>
            {log.metadata?.entityId && <Field icon={Hash} label="Record ID"><CopyChip value={log.metadata.entityId} label="Copy record ID" /></Field>}
            <Field icon={CalendarClock} label="Recorded">{new Date(log.timestamp).toLocaleString('en-GB')}</Field>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ActivityLogDetailPage;
