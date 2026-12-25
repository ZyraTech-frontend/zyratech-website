/**
 * Website details a super admin edits in Settings (C-111). Same defaults as the API
 * (src/shared/config/siteDetails.ts), used until the saved details arrive or if they can't be loaded.
 */
const item = (label, type, rest) => ({ label, type, hidden: false, path: '', links: [], heading: '', imageUrl: '', ...rest });

export const DEFAULT_SITE = {
  siteName: 'Zyra Tech Hub',
  tagline: "Empowering Ghana's Future Through Technology and Innovation.",
  logoUrl: '',
  email: 'info@zyratechhub.com',
  phone: '+233 55 955 4261',
  address: 'Koforidua, Eastern Region, Ghana',
  hoursWeekday: '',
  hoursWeekend: '',
  hrName: 'Magdalene',
  hrTitle: 'Human Resources Team Lead',
  hrEmail: 'magdalene@zyratech.com',
  hrPhotoUrl: '',
  socials: {
    linkedin: 'https://www.linkedin.com/company/zyratechhub/',
    x: 'https://x.com/zyratech_hub',
    instagram: 'https://www.instagram.com/zyratechhub',
    tiktok: 'https://www.tiktok.com/@zyratechhub',
    facebook: '',
    youtube: '',
    whatsapp: 'https://wa.me/message/JNPRU4YUGAU5K1',
  },
  footer: [
    { title: 'About', links: [{ label: 'Our Story', path: '/about' }, { label: 'Mission & Vision', path: '/impact' }, { label: 'Team', path: '/about#team' }] },
    { title: 'Programs', links: [{ label: 'Training', path: '/training' }, { label: 'Projects', path: '/projects' }, { label: 'Impact', path: '/impact' }] },
    { title: 'Get Involved', links: [{ label: 'Partner', path: '/partner' }, { label: 'Join Us', path: '/contact' }] },
    { title: 'Resources', links: [{ label: 'Blog', path: '/blog' }, { label: 'Gallery', path: '/gallery' }, { label: 'FAQ', path: '/faq' }] },
  ],
  // The top menu (C-112): link and button open a page, list opens links, panel adds a picture and heading
  menu: [
    item('Home', 'link', { path: '/' }),
    item('About', 'list', { links: [{ label: 'Who We Are', path: '/about' }, { label: 'Our Values', path: '/impact' }, { label: 'FAQ', path: '/faq' }] }),
    item('Services', 'panel', {
      heading: 'ZyraTech Services',
      links: [{ label: 'Our Engagement Models', path: '/collaboration-models' }, { label: 'Our Services', path: '/our-services' }, { label: 'Quality Assurance', path: '/quality-assurance' }, { label: 'Work With Us', path: '/work-with-us' }],
    }),
    item('Projects', 'link', { path: '/projects' }),
    item('Partnership', 'link', { path: '/partner' }),
    item('Insights', 'list', { links: [{ label: 'Blog', path: '/blog' }, { label: 'Media Gallery', path: '/gallery' }] }),
    item('Jobs', 'link', { path: '/jobs' }),
    item('Contact', 'link', { path: '/contact' }),
    item('ZyraTech Training', 'button', { path: '/training' }),
  ],
};
export const BUILT_IN_LOGO = '/zyrateclogopng.webp';
export const BUILT_IN_MENU_PICTURE = '/images/servicenav.webp';
export const BUILT_IN_HR_PHOTO = '/images/Dalene.webp';

const KEY = 'zth_site';

/** Saved details over the defaults, so a missing part never leaves a gap on the page. */
export const mergeSite = (saved) => ({
  ...DEFAULT_SITE,
  ...(saved || {}),
  socials: { ...DEFAULT_SITE.socials, ...(saved?.socials || {}) },
  footer: Array.isArray(saved?.footer) && saved.footer.length ? saved.footer : DEFAULT_SITE.footer,
  menu: Array.isArray(saved?.menu) && saved.menu.length ? saved.menu : DEFAULT_SITE.menu,
});

/** The copy from the last visit, so an old phone number doesn't flash before the new one loads. */
export const readSavedSite = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
};
export const rememberSite = (site) => {
  try { localStorage.setItem(KEY, JSON.stringify(site)); } catch { /* storage blocked: the defaults show first */ }
};

export const telLink = (phone) => `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;
