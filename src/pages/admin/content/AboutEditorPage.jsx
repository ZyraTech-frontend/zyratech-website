/**
 * The public About page (content permission, C-113). One tab per section, one save, live preview.
 * Layout reference: "Web page Builder-Edit page" (Dribbble).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Eye, EyeOff, Plus, RotateCcw, Save } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import PagePreview from '../../../components/admin/settings/PagePreview';
import { ImageField, Panel, TextField } from '../../../components/admin/settings/fields';
import { PageSuggestions, RowTools } from '../../../components/admin/settings/LinkRows';
import { moveItem, swapItem } from '../../../components/admin/settings/lists';
import { Button, PageHeader, Tabs } from '../../../components/admin/ui/AdminKit';
import { DataState, SkeletonForm } from '../../../components/states';
import AboutHero from '../../../components/pages/about/AboutHero';
import OurMission from '../../../components/pages/about/OurMission';
import WhyGhana from '../../../components/pages/about/WhyGhana';
import Milestones from '../../../components/pages/about/Milestones';
import SplitTestimonial from '../../../components/pages/about/SplitTestimonial';
import ImpactCTA from '../../../components/pages/about/ImpactCTA';
import Timeline from '../../../components/pages/about/Timeline';
import useLeaveGuard from '../../../hooks/useLeaveGuard';
import contentService from '../../../services/contentService';
import { addNotification } from '../../../store/slices/uiSlice';
import { ABOUT_PICTURES } from '../../../utils/aboutPage';

const MAX_ITEMS = 8;
const long = (rows) => ({ as: 'textarea', rows, maxLength: 1200 });
const LINK = [['linkText', 'Link words', { maxLength: 60 }], ['linkPath', 'Link opens', { list: 'site-pages', placeholder: '/impact or https://' }]];

// Each section: its fields in order [field, label, extra], and the website part that shows it
const SECTIONS = {
  hero: { label: 'Top banner', View: AboutHero, picture: 'Background picture', fields: [['title', 'Heading, first line', { maxLength: 90 }], ['highlight', 'Heading, blue line', { maxLength: 60, hint: 'Leave empty to hide' }], ['text', 'Text', long(4)]] },
  mission: { label: 'Mission', View: OurMission, fields: [['title', 'Heading', { maxLength: 90 }], ['text', 'Text', long(5)]] },
  why: { label: 'Why Ghana', View: WhyGhana, fields: [['title', 'Heading', { maxLength: 90 }], ['text', 'First paragraph', long(5)], ...LINK, ['text2', 'Second paragraph', { ...long(5), hint: 'Leave empty to hide' }]] },
  milestones: { label: 'Milestones', View: Milestones, picture: 'Picture', fields: [['title', 'Heading', { maxLength: 90 }]], items: { one: 'milestone', fields: [['title', 'Title', { maxLength: 90 }], ['text', 'Text', long(3)]] } },
  story: { label: 'Story', View: SplitTestimonial, picture: 'Photo', fields: [['title', 'Heading', { maxLength: 90 }], ['text', 'Their words', long(7)], ['name', 'Name', { maxLength: 80 }], ['role', 'Who they are', { maxLength: 100, hint: 'Leave empty to hide' }]] },
  banner: { label: 'Blue banner', View: ImpactCTA, fields: [['title', 'Heading, first line', { maxLength: 90 }], ['title2', 'Heading, second line', { maxLength: 90, hint: 'Leave empty to hide' }], ...LINK] },
  timeline: { label: 'Timeline', View: Timeline, fields: [['title', 'Heading', { maxLength: 90 }]], items: { one: 'year', fields: [['year', 'Year', { maxLength: 20 }], ['title', 'Title', { maxLength: 90 }], ['text', 'Text', long(3)]] } },
};
const TABS = Object.entries(SECTIONS).map(([value, { label }]) => ({ value, label }));

const ItemsEditor = ({ items, one, fields, name, errors, onChange }) => (
  <div className="space-y-4">
    {errors[`${name}.items`] && <p role="alert" className="text-xs text-red-600">{errors[`${name}.items`]}</p>}
    {items.map((item, i) => {
      const label = item.title || `${one} ${i + 1}`;
      return (
        <fieldset key={i} className="rounded-2xl border border-gray-200 p-4">
          <legend className="sr-only">{label}</legend>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-sm font-medium text-gray-900">{label}</p>
            <RowTools name={label} index={i} count={items.length} onMove={(a, b) => onChange(moveItem(items, a, b))} onRemove={() => onChange(items.filter((_, k) => k !== i))} />
          </div>
          <div className="grid gap-4">
            {fields.map(([field, text, extra]) => (
              <TextField key={field} label={text} value={item[field]} onChange={(v) => onChange(swapItem(items, i, { ...item, [field]: v }))} error={errors[`${name}.${i}.${field}`]} {...extra} />
            ))}
          </div>
        </fieldset>
      );
    })}
    {items.length < MAX_ITEMS && <Button icon={Plus} onClick={() => onChange([...items, Object.fromEntries(fields.map(([f]) => [f, '']))])}>Add a {one}</Button>}
  </div>
);

const AboutEditorPage = () => {
  const dispatch = useDispatch();
  const [tab, setTab] = useState('hero');
  const [about, setAbout] = useState(null);
  const [original, setOriginal] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [errors, setErrors] = useState({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await contentService.getAdminAbout();
      setAbout(data.about);
      setOriginal(data.original);
    } catch (err) { setLoadError(err); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useLeaveGuard(dirty, 'Your changes to the About page will be lost.', useCallback(() => setDirty(false), []));

  const change = (patch) => {
    setAbout((a) => ({ ...a, [tab]: { ...a[tab], ...patch } }));
    // Items move, so any change to them clears all of their messages
    const fixed = (key) => Object.keys(patch).some((f) => key === `${tab}.${f}` || (f === 'items' && /^\d/.test(key.slice(tab.length + 1))));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k.startsWith(`${tab}.`) && fixed(k)))));
    setDirty(true);
  };
  const save = async () => {
    setSaving(true);
    try {
      const data = await contentService.saveAbout(about);
      setAbout(data.about);
      setErrors({});
      setDirty(false);
      dispatch(addNotification({ type: 'success', message: 'Saved. The About page now shows this.' }));
    } catch (err) {
      const details = err?.response?.data?.error?.details;
      const found = details && typeof details === 'object' ? details : {};
      setErrors(found);
      const broken = Object.keys(found).map((k) => k.split('.')[0]).filter((k) => SECTIONS[k]);
      if (broken.length && !broken.includes(tab)) setTab(broken[0]);
      dispatch(addNotification({ type: 'error', message: err?.userMessage || "Couldn't save. Please try again." }));
    } finally { setSaving(false); }
  };

  const { label, View, fields, items, picture } = SECTIONS[tab];
  const saveButton = (rest) => <Button variant="primary" icon={Save} loading={saving} disabled={saving || !dirty} onClick={save} {...rest}>Save</Button>;

  return (
    <AdminLayout>
      <PageHeader
        title="About page"
        subtitle="Change what visitors read on the About page of the website."
        actions={about && <>{dirty && <span className="mr-1 text-sm text-amber-700">Not saved yet</span>}{saveButton()}</>}
      />
      <div className="max-w-[1480px] pb-10">
        <DataState loading={!about && !loadError} error={loadError} isEmpty={!about} onRetry={load} skeleton={<SkeletonForm />}>
          {() => {
            const data = about[tab];
            return (
              <div className="space-y-6">
                <Tabs label="Sections of the page" items={TABS} value={tab} onChange={setTab} />
                <PageSuggestions />
                <div className="grid gap-6 xl:grid-cols-2">
                  <div className="min-w-0 space-y-4">
                    <Panel title={label} text={data.hidden ? 'Hidden: visitors don’t see this section.' : undefined}>
                      <div className="grid gap-5">
                        {picture && <div><ImageField key={tab} label={picture} value={data.imageUrl} builtIn={ABOUT_PICTURES[tab]} onChange={(v) => change({ imageUrl: v })} error={errors[`${tab}.imageUrl`]} upload={contentService.uploadImage} cover hint={tab === 'story' && !data.imageUrl ? 'This is a stock photo. Upload a real one, with their permission.' : undefined} /></div>}
                        {fields.map(([field, text, extra]) => (
                          <TextField key={`${tab}-${field}`} label={text} value={data[field]} onChange={(v) => change({ [field]: v })} error={errors[`${tab}.${field}`]} {...extra} />
                        ))}
                        {items && <ItemsEditor name={tab} {...items} items={data.items} errors={errors} onChange={(next) => change({ items: next })} />}
                      </div>
                    </Panel>
                    <div className="flex flex-wrap items-center gap-2">
                      {'hidden' in data && <Button icon={data.hidden ? Eye : EyeOff} disabled={saving} onClick={() => change({ hidden: !data.hidden })}>{data.hidden ? 'Show this section' : 'Hide this section'}</Button>}
                      <Button variant="ghost" icon={RotateCcw} disabled={saving} onClick={() => change(original[tab])}>Fill in the original</Button>
                      {dirty && saveButton({ className: 'ml-auto xl:hidden' })}
                    </div>
                  </div>
                  <PagePreview note={data.hidden ? 'hidden from visitors' : undefined}>
                    <div className={data.hidden ? 'opacity-40' : ''}><View key={tab} data={data} /></div>
                  </PagePreview>
                </div>
              </div>
            );
          }}
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default AboutEditorPage;
