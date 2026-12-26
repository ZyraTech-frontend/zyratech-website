/**
 * Website > Page text (content permission, C-114): pick a page, change its words and pictures, see them at once.
 * Training, Jobs and Projects > Page text are the same screen with that team's own pages (C-128, C-130).
 * Each page is described in src/content/pageText; this form is built from that, so a new page needs no new screen.
 * Layout reference: "Web page Builder-Edit page" (Dribbble), the same as the About page editor.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, RotateCcw, Save } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { PAGES } from '../../../components/admin/content/pageWords';
import PagePreview from '../../../components/admin/settings/PagePreview';
import ItemsEditor from '../../../components/admin/settings/ItemsEditor';
import { ImageField, Panel, TextField } from '../../../components/admin/settings/fields';
import { PageSuggestions } from '../../../components/admin/settings/LinkRows';
import { Button, PageHeader, Select, Tabs } from '../../../components/admin/ui/AdminKit';
import { DataState, SkeletonForm } from '../../../components/states';
import { changedOnly, maxOf, missingText, pageText } from '../../../content/pageText/text';
import { setPages } from '../../../content/pageText/store';
import useLeaveGuard from '../../../hooks/useLeaveGuard';
import contentService from '../../../services/contentService';
import { addNotification } from '../../../store/slices/uiSlice';

const TEAMS = { training: 'Training', jobs: 'Jobs', projects: 'Projects' };
const MAX_ITEMS = 20;
const MAX_TABS = 8; // more sections than this are easier to find in a dropdown
const inputOf = (f, name = '') => ({
  maxLength: maxOf(f),
  ...(f.rows && { as: 'textarea', rows: f.rows }),
  ...(f.optional && { hint: 'Leave empty to hide' }),
  ...(name.endsWith('Path') && { list: 'site-pages', placeholder: '/contact or https://' }),
});

const PageTextPage = ({ team }) => {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const pages = PAGES.filter((p) => p.team === team);
  const page = pages.find((p) => p.def.page === params.get('page')) || pages[0];
  const { def, views = {}, Preview } = page;
  const tab = def.sections[params.get('section')] ? params.get('section') : Object.keys(def.sections)[0];
  const [saved, setSaved] = useState(null); // what the API holds, for every page
  const [edits, setEdits] = useState({}); // pages with changes that are not saved yet
  const [loadError, setLoadError] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoadError(null);
    try { setSaved(await contentService.getAdminPageTexts()); } catch (err) { setLoadError(err); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const dirty = !!edits[def.page];
  useLeaveGuard(Object.keys(edits).length > 0, 'Your changes to the page text will be lost.', useCallback(() => setEdits({}), []));

  const open = (next) => { setErrors({}); setParams(next, { replace: true }); };
  const words = saved && (edits[def.page] || pageText(def, saved[def.page]));
  const setSection = (patch) => {
    setEdits((e) => ({ ...e, [def.page]: { ...words, [tab]: { ...words[tab], ...patch } } }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !Object.keys(patch).some((f) => k === `${tab}.${f}` || k.startsWith(`${tab}.${f}.`)))));
  };
  const showErrors = (found) => {
    setErrors(found);
    const broken = Object.keys(found).map((k) => k.split('.')[0]).filter((k) => def.sections[k]);
    if (broken.length && !broken.includes(tab)) setParams({ page: def.page, section: broken[0] }, { replace: true });
  };
  const save = async () => {
    const missing = missingText(def, words);
    if (Object.keys(missing).length) {
      showErrors(missing);
      dispatch(addNotification({ type: 'error', message: 'Please check the highlighted details' }));
      return;
    }
    setSaving(true);
    try {
      const kept = await contentService.savePageText(def.page, changedOnly(def, words));
      const next = { ...saved, [def.page]: kept };
      setSaved(next);
      setPages(next);
      setEdits((e) => Object.fromEntries(Object.entries(e).filter(([k]) => k !== def.page)));
      setErrors({});
      dispatch(addNotification({ type: 'success', message: `Saved. The website now shows this.` }));
    } catch (err) {
      const details = err?.response?.data?.error?.details;
      showErrors(details && typeof details === 'object' ? details : {});
      dispatch(addNotification({ type: 'error', message: err?.userMessage || "Couldn't save. Please try again." }));
    } finally { setSaving(false); }
  };
  const saveButton = (rest) => <Button variant="primary" icon={Save} loading={saving} disabled={saving || !dirty} onClick={save} {...rest}>Save</Button>;

  return (
    <AdminLayout>
      <PageHeader
        title={TEAMS[team] ? `${TEAMS[team]} page text` : 'Page text'}
        subtitle={`Change the words and pictures on the public ${TEAMS[team] ? `${TEAMS[team].toLowerCase()} page${pages.length > 1 ? 's' : ''}` : 'pages'}.`}
        actions={saved && <>{dirty && <span className="mr-1 text-sm text-amber-700">Not saved yet</span>}{saveButton()}</>}
      />
      <div className="max-w-[1480px] pb-10">
        <DataState loading={!saved && !loadError} error={loadError} isEmpty={!saved} onRetry={load} skeleton={<SkeletonForm />}>
          {() => {
            const section = def.sections[tab];
            const sections = Object.entries(def.sections).map(([value, { label }]) => ({ value, label }));
            const openSection = (next) => setParams({ page: def.page, section: next }, { replace: true });
            const t = words[tab];
            const View = views[tab];
            const original = pageText(def)[tab];
            return (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  {pages.length > 1 && <Select label="Page" value={def.page} onChange={(p) => open({ page: p })} options={pages.map((p) => ({ value: p.def.page, label: p.def.title + (edits[p.def.page] ? ' (not saved)' : '') }))} />}
                  {sections.length > MAX_TABS
                    ? <Select label="Section of the page" value={tab} onChange={openSection} options={sections} />
                    : <Tabs label="Sections of the page" items={sections} value={tab} onChange={openSection} />}
                </div>
                <PageSuggestions />
                <div className="grid gap-6 xl:grid-cols-2">
                  <div className="min-w-0 space-y-4">
                    <Panel title={section.label} text={t.hidden ? 'Hidden: visitors don’t see this section.' : undefined}>
                      <div className="grid gap-5" key={`${def.page}-${tab}`}>
                        {Object.entries(section.fields).map(([name, f]) => (name.endsWith('Url') ? (
                          <div key={name}><ImageField label={f.label} value={t[name] === f.value ? '' : t[name]} builtIn={f.value} onChange={(v) => setSection({ [name]: v || f.value })} error={errors[`${tab}.${name}`]} upload={contentService.uploadImage} cover={!name.startsWith('logo')} /></div>
                        ) : (
                          <TextField key={name} label={f.label} value={t[name]} onChange={(v) => setSection({ [name]: v })} error={errors[`${tab}.${name}`]} {...inputOf(f, name)} />
                        )))}
                        {Object.entries(section.lists || {}).map(([name, list]) => (
                          <ItemsEditor key={name} items={t[name]} one={list.one} fixed={list.fixed} max={MAX_ITEMS} fields={Object.entries(list.fields).map(([f, o]) => [f, o.label, inputOf(o, f)])} errors={errors} listError={errors[`${tab}.${name}`]} errorKey={`${tab}.${name}`} onChange={(items) => setSection({ [name]: items })} />
                        ))}
                      </div>
                    </Panel>
                    <div className="flex flex-wrap items-center gap-2">
                      {!section.noHide && <Button icon={t.hidden ? Eye : EyeOff} disabled={saving} onClick={() => setSection({ hidden: !t.hidden })}>{t.hidden ? 'Show this section' : 'Hide this section'}</Button>}
                      <Button variant="ghost" icon={RotateCcw} disabled={saving} onClick={() => setSection(original)}>Fill in the original</Button>
                      {dirty && saveButton({ className: 'ml-auto xl:hidden' })}
                    </div>
                  </div>
                  {Preview ? <Preview preview={t} path={section.path} /> : View ? (
                    <PagePreview note={t.hidden ? 'hidden from visitors' : undefined}>
                      <div className={t.hidden ? 'opacity-40' : ''}><View key={`${def.page}-${tab}`} preview={t} /></div>
                    </PagePreview>
                  ) : (
                    <p className="text-sm text-gray-500">These words are spread over the whole page, so there is no preview here. Save, then open {section.path || def.path} on the website to see them.</p>
                  )}
                </div>
              </div>
            );
          }}
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default PageTextPage;
