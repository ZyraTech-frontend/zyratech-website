# Guide — The five states (every screen, every data area)

Adopted from the ERA AXIS / Purple Innovator UI rules (D-021). Every screen, and every part of a screen that loads data,
ships all five states: **loading · empty · error · populated · offline**. A screen is not done until all five work.

| State | What the user sees | Rules |
| --- | --- | --- |
| **Loading** | Grey placeholder shaped like the real page (cards, table rows, form, detail) | Never a full-page spinner. Nothing is drawn for the first **200 ms** (fast loads never flash); once shown, it stays at least **500 ms** (no flicker). |
| **Empty** | One short sentence and at most one action, e.g. "No courses yet." + **Add course** | Bare on the page, never inside a card. A filtered/searched list says so ("No jobs match these filters." + **Reset filters**). |
| **Error** | Plain words, what to do next, a short reference code (`ERR-503-K7Q2`) and **Try again** | Shown where the content would be, so the page title and buttons stay. An outage is never shown as "not found" or "invalid". The code and the full error go to the browser console. |
| **Populated** | The normal screen with real data | — |
| **Offline** | A quiet dark banner at the top: "You're offline. You can keep reading; saving and sending will work again when you reconnect." | Content already loaded stays readable. Buttons that need the internet are greyed out with the reason. Requests are not sent while offline. |

## The building blocks (`src/components/states/`)

| Piece | Use it for |
| --- | --- |
| `DataState` | Wrap any data area: `loading`, `error`, `isEmpty`, `onRetry`, `skeleton`, `empty` → picks the right state. Keeps loaded content when a refresh fails offline. |
| `TableStateRows` | The same, as rows inside an existing `<tbody>` (keeps the table header). |
| `DelayedSkeleton` | Pages that `return` early while loading: `if (loading) return <AdminLayout><DelayedSkeleton><SkeletonDetail /></DelayedSkeleton></AdminLayout>` |
| `SkeletonCards`, `SkeletonTable`, `SkeletonList`, `SkeletonDetail`, `SkeletonForm`, `SkeletonStats`, `SkeletonBox` | Grey shapes; pick the one that looks like the page. Existing page skeletons (`AlbumSkeleton`, `CourseGridSkeleton`, `JobListSkeleton`, `DetailPageSkeleton`) are still used where they fit better. |
| `EmptyState`, `ErrorState` | The empty and error blocks on their own. |
| `describeError(error)` | Turns any error into `{ title, message, code }`: offline, can't reach server, timeout, 401, 403, 404, 429, 5xx. |
| `OfflineBanner` | Mounted once in `App.jsx` (public site and admin). Sets `<html data-offline>` while offline. |
| `useOnlineStatus()`, `useNeedsNetwork(reason)` | Read the connection; spread `useNeedsNetwork('Connect to save')` on a button that needs the network. |

Global parts:
- `src/services/api.js`: a request interceptor refuses to send while offline (error code `OFFLINE`).
- `src/index.css`: while offline, `form button[type="submit"]` and anything with `data-needs-network` are greyed out and
  can't be pressed. The shared delete/publish confirm dialog uses `useNeedsNetwork`.
- `components/admin/shared/LoadingSpinner` now shows a delayed skeleton (old imports keep working).
- `hooks/usePageCache` (admin lists) and `usePublicPage` (public pages) return `data`, `loading`, the original `error` and `reload()`.

## Pattern

```jsx
const [items, setItems] = useState([]);
const [loading, setLoading] = useState(true);
const [loadError, setLoadError] = useState(null);

const load = async () => {
  setLoadError(null);
  try { setLoading(true); setItems(await service.list()); }
  catch (err) { setLoadError(err); }            // keep the error object, not a string
  finally { setLoading(false); }
};

<DataState
  loading={loading}
  error={loadError}
  isEmpty={filtered.length === 0}
  onRetry={load}
  skeleton={<SkeletonCards />}
  empty={search ? { message: 'Nothing matches your search.' } : { message: 'No benefits yet.', actionLabel: 'Add benefit', onAction: add }}
>
  {/* populated UI */}
</DataState>
```

Toasts are still fine for **actions** (save, delete); the five states are for **showing data**.

## Where it is applied (2026-12-12)

- **Admin lists:** benefits, hero slides, services, contact inquiries, gallery, partnerships, course applications,
  administrators, blog (table rows), jobs, newsletter subscribers, campaign history, projects, project requests, training
  courses, activity logs, testimonials.
- **Admin detail / content / settings:** job, job application, project, project request, application, course, blog
  article, contact inquiry, payment, activity log details; About, About quote, QA, Work with us, Partnership content,
  Impact, FAQ, Payments, Pending actions; SMTP, email addresses, email templates, Settings; super admin and regular admin
  dashboards.
- **Admin forms (edit mode):** benefit, hero slide, milestone, partnership story, service, timeline item, album, job,
  impact metric, impact story, blog article, course.
- **Public:** blog list and article, gallery grid and album, impact, services grid, quality assurance, work with us,
  course detail, all five programme lists, jobs list, job detail, job apply, projects portfolio and project detail,
  home "Featured projects", FAQ.

Not yet (C-036): testimonial and FAQ edit forms (they load into the form without a loading state), admin profile,
home marketing sections that hide themselves when empty (hero, partners, testimonials, benefits, about quote).

## Check before a screen is accepted

- [ ] Throttle the network (DevTools → Slow 3G): a grey skeleton appears, no spinner, no flash on a fast reload.
- [ ] Empty data: one sentence and one action, not inside a card.
- [ ] Block the API (DevTools → Network → block `staging-api.zyratechhub.com`): plain-words error, reference code,
      **Try again** works once unblocked; the title and buttons are still there.
- [ ] DevTools → Network → **Offline**: the banner appears, loaded content stays, save/submit buttons are greyed out.
- [ ] Unit tests: `src/components/states/states.test.jsx` (`npx vitest run`).

**Reading fields of the data inside `DataState`.** Children are built before `DataState` decides what to show, so
`{job.title}` crashes while `job` is still loading (this broke the job application page, fixed 2026-12-14). Pass a
function instead, which is only called once the data exists:
`<DataState loading={loading} error={error} isEmpty={!job}>{() => <h1>{job.title}</h1>}</DataState>`, or guard with
`{job && (...)}`.
