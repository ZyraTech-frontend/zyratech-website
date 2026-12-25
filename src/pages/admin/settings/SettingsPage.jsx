/**
 * Settings (super admin). Brand, contact, social links, menu and footer are the website details: one save,
 * used by the public website and the emails (C-111, C-112). Payments and Email have their own screens.
 * Layout references: "Brand color - card settings" by Alloy Design (Dribbble), Uvodo brand settings (SaaSFrame).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { AtSign, ChevronRight, MailOpen, RotateCcw, Save, Server } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import PaymentSettingsTab from '../../../components/admin/settings/PaymentSettingsTab';
import FooterEditor from '../../../components/admin/settings/FooterEditor';
import MenuEditor from '../../../components/admin/settings/MenuEditor';
import SitePreview from '../../../components/admin/settings/SitePreview';
import { ImageField, Panel, TextField } from '../../../components/admin/settings/fields';
import { Button, PageHeader, Tabs } from '../../../components/admin/ui/AdminKit';
import { DataState, SkeletonForm } from '../../../components/states';
import useLeaveGuard from '../../../hooks/useLeaveGuard';
import settingsService from '../../../services/settingsService';
import { fetchSettings } from '../../../store/slices/settingsSlice';
import { addNotification } from '../../../store/slices/uiSlice';
import { BUILT_IN_HR_PHOTO, BUILT_IN_LOGO } from '../../../utils/siteDetails';

// Which details each tab edits; also used to open the right tab when something needs fixing
const DETAILS = {
  brand: ['siteName', 'tagline', 'logoUrl'],
  contact: ['email', 'phone', 'address', 'hoursWeekday', 'hoursWeekend', 'hrName', 'hrTitle', 'hrEmail', 'hrPhotoUrl'],
  social: ['socials'],
  menu: ['menu'],
  footer: ['footer'],
};
const TABS = [
  { value: 'brand', label: 'Brand' }, { value: 'contact', label: 'Contact' }, { value: 'social', label: 'Social links' },
  { value: 'menu', label: 'Menu' }, { value: 'footer', label: 'Footer' }, { value: 'payments', label: 'Payments' }, { value: 'email', label: 'Email' },
];
const SOCIAL_FIELDS = [
  ['linkedin', 'LinkedIn'], ['x', 'X (Twitter)'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'],
  ['facebook', 'Facebook'], ['youtube', 'YouTube'], ['whatsapp', 'WhatsApp'],
];
const EMAIL_PAGES = [
  ['/admin/settings/email/templates', MailOpen, 'Email templates', 'The wording, logo and colours of every email'],
  ['/admin/settings/email/addresses', AtSign, 'Email addresses', 'The company addresses emails come from'],
  ['/admin/settings/email/smtp', Server, 'Email server', 'The connection used to send emails, and a test'],
];
const tabOfError = (key) => Object.keys(DETAILS).find((t) => DETAILS[t].includes(key.split('.')[0]));

const SettingsPage = () => {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.value === params.get('tab')) ? params.get('tab') : 'brand';
  const openTab = (next) => setParams({ tab: next }, { replace: true });
  const [site, setSite] = useState(null);
  const [original, setOriginal] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [errors, setErrors] = useState({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [menuFits, setMenuFits] = useState(true);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await settingsService.getSite();
      setSite(data.site);
      setOriginal(data.original);
    } catch (err) { setLoadError(err); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useLeaveGuard(dirty, 'Your changes to the website details will be lost.', useCallback(() => setDirty(false), []));

  const change = (patch) => {
    setSite((s) => ({ ...s, ...patch }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k.split('.')[0] in patch))));
    setDirty(true);
  };
  const save = async () => {
    setSaving(true);
    try {
      const data = await settingsService.saveSite(site);
      setSite(data.site);
      setErrors({});
      setDirty(false);
      dispatch(fetchSettings({ force: true }));
      dispatch(addNotification({ type: 'success', message: 'Saved. The website and emails now use these details.' }));
    } catch (err) {
      const details = err?.response?.data?.error?.details;
      const found = details && typeof details === 'object' ? details : {};
      setErrors(found);
      const broken = Object.keys(found).map(tabOfError).filter(Boolean);
      if (broken.length && !broken.includes(tab)) openTab(broken[0]);
      dispatch(addNotification({ type: 'error', message: err?.userMessage || "Couldn't save. Please try again." }));
    } finally { setSaving(false); }
  };

  const text = (key, label, rest = {}) => <TextField label={label} value={site[key]} onChange={(v) => change({ [key]: v })} error={errors[key]} {...rest} />;
  const isDetails = tab in DETAILS;

  const forms = {
    brand: () => (
      <Panel title="Brand" text="Shown at the top and bottom of every public page. Emails use the name and tagline too; their logo is set in Email templates.">
        <div className="grid gap-5">
          <ImageField label="Logo" value={site.logoUrl} builtIn={BUILT_IN_LOGO} onChange={(v) => change({ logoUrl: v })} error={errors.logoUrl} hint="PNG, JPG or WebP. It sits on white in the menu and on black in the footer, so check both in the preview." />
          {text('siteName', 'Name', { wide: true, maxLength: 60 })}
          {text('tagline', 'Tagline', { wide: true, as: 'textarea', rows: 2, maxLength: 160 })}
        </div>
      </Panel>
    ),
    contact: () => (
      <div className="space-y-5">
        <Panel title="Contact details" text="Used in the footer, on the contact page and in emails.">
          <div className="grid gap-5 sm:grid-cols-2">
            {text('phone', 'Phone number', { type: 'tel' })}
            {text('email', 'Email', { type: 'email' })}
            {text('address', 'Address', { wide: true, maxLength: 200 })}
            {text('hoursWeekday', 'Weekday hours', { maxLength: 60, placeholder: 'e.g. 8:00 am to 5:00 pm', hint: 'Leave empty to hide' })}
            {text('hoursWeekend', 'Weekend hours', { maxLength: 60, placeholder: 'e.g. Closed', hint: 'Leave empty to hide' })}
          </div>
        </Panel>
        <Panel title="HR contact" text="The person shown in the “contact HR” section on public pages.">
          <div className="grid gap-5 sm:grid-cols-2">
            <ImageField label="Photo" round value={site.hrPhotoUrl} builtIn={BUILT_IN_HR_PHOTO} onChange={(v) => change({ hrPhotoUrl: v })} error={errors.hrPhotoUrl} />
            {text('hrName', 'Full name', { maxLength: 80 })}
            {text('hrTitle', 'Job title', { maxLength: 80 })}
            {text('hrEmail', 'HR email', { type: 'email', wide: true })}
          </div>
        </Panel>
      </div>
    ),
    social: () => (
      <Panel title="Social links" text="Paste the full address of each page. An empty one is hidden from the website.">
        <div className="grid gap-5">
          {SOCIAL_FIELDS.map(([key, label]) => (
            <TextField key={key} label={label} type="url" placeholder="https://" value={site.socials[key]} onChange={(v) => change({ socials: { ...site.socials, [key]: v } })} error={errors[`socials.${key}`]} />
          ))}
        </div>
      </Panel>
    ),
    menu: () => (
      <Panel title="Top menu" text="The row of links at the top of the website. Phones show the same items. The training pages keep their own menu.">
        <MenuEditor items={site.menu} onChange={(menu) => change({ menu })} errors={errors} fits={menuFits} />
      </Panel>
    ),
    footer: () => (
      <Panel title="Footer links" text="Type a page on the website, like /about, or a full https:// address.">
        <FooterEditor groups={site.footer} onChange={(footer) => change({ footer })} errors={errors} />
      </Panel>
    ),
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Settings"
        subtitle="Change what the public website and emails show about you."
        actions={(isDetails || dirty) && site && (
          <>
            {dirty && <span className="mr-1 text-sm text-amber-700">Not saved yet</span>}
            <Button variant="primary" icon={Save} loading={saving} disabled={saving || !dirty} onClick={save}>Save</Button>
          </>
        )}
      />
      <div className="max-w-[1480px] space-y-6 pb-10">
        <Tabs label="Settings" items={TABS} value={tab} onChange={openTab} />
        {isDetails && (
          <DataState loading={!site && !loadError} error={loadError} isEmpty={!site} onRetry={load} skeleton={<SkeletonForm />}>
            {() => (
              <div className="grid gap-6 xl:grid-cols-2">
                <div className="min-w-0 space-y-4">
                  {forms[tab]()}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Button variant="ghost" icon={RotateCcw} disabled={saving} onClick={() => change(Object.fromEntries(DETAILS[tab].map((k) => [k, original[k]])))}>Fill in the original</Button>
                    {dirty && <Button variant="primary" icon={Save} loading={saving} disabled={saving} onClick={save} className="xl:hidden">Save changes</Button>}
                  </div>
                </div>
                <SitePreview site={site} onMenuFit={setMenuFits} />
              </div>
            )}
          </DataState>
        )}
        {tab === 'payments' && <PaymentSettingsTab />}
        {tab === 'email' && (
          <ul className="divide-y divide-gray-100 overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            {EMAIL_PAGES.map(([to, Icon, title, about]) => (
              <li key={to}>
                <Link to={to} className="flex items-center gap-4 p-5 outline-none hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#004fa2]/30">
                  <Icon size={20} className="shrink-0 text-[#004fa2]" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-gray-900">{title}</span>
                    <span className="block text-sm text-gray-500">{about}</span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-gray-400" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AdminLayout>
  );
};

export default SettingsPage;
