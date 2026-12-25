import { useMemo, useSyncExternalStore } from 'react';
import { sectionText } from './text';
import { getPages, subscribe } from './store';

/** The words of one section. `hidden` is true when an admin hid it. The editor passes `preview` to show unsaved words. */
const useSection = (def, name, preview) => {
  const saved = useSyncExternalStore(subscribe, getPages, getPages)[def.page]?.[name];
  const live = useMemo(() => sectionText(def.sections[name], saved), [def, name, saved]);
  return preview ? { ...preview, hidden: false } : live;
};

export default useSection;
