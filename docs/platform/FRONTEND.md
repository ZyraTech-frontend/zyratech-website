# Frontend guide — `ZyraTech-website`

One React app holds the **public website** and the **admin dashboard** (`/admin/*`). React 19, Vite 7, React Router 6,
Redux Toolkit, Tailwind 4, Framer Motion, Axios. Hosted on AWS Amplify.

## Folder layout

```
ZyraTech-website/
├── src/
│   ├── main.jsx, App.jsx        # routes: public pages (lazy-loaded) + /admin pages behind ProtectedRoute
│   ├── pages/
│   │   ├── public/              # website pages (home, about, training, jobs, blog, gallery, projects, contact…)
│   │   └── admin/               # dashboard pages (one folder per area)
│   ├── components/
│   │   ├── pages/               # sections used by public pages
│   │   └── admin/               # layout (sidebar, header), common, dashboard widgets, settings tabs, training
│   ├── services/                # ALL API calls (one file per area); api.js = shared axios instance
│   ├── store/                   # Redux: authSlice, coursesSlice, paymentsSlice, settingsSlice, uiSlice, usersSlice, pageCacheSlice (used through hooks/usePageCache.js, C-129)
│   ├── hooks/                   # useAuth, usePermissions, useSiteDetails, useLeaveGuard, useActivityLogger
│   ├── utils/                   # constants, permissions (old role list — C-011), permissionHelper, imageUrl
│   ├── data/                    # static sample data: blog fallback, partnership form options, training courses (see C-024)
│   └── test/                    # Vitest setup
├── public/                      # images, robots.txt, sitemap
├── scripts/generate-sitemap.js  # runs before every build
├── amplify.yml                  # Amplify build + security/cache headers
├── .github/workflows/ci.yml     # lint + build on push/PR to main and dev
├── zyratech-postman-collection.json
└── docs/platform/               # this documentation (master copy) + tools/
```

## How data flows

`Page → service function (src/services/<area>Service.js) → api.js (adds Bearer token, refreshes on 401) → API`.
Pages never build full URLs. The base URL comes from `VITE_API_BASE_URL`.

## Services → backend area

| Service | Backend area |
| --- | --- |
| `authService` | auth (login, 2FA, profile, sessions) |
| `userService` | admin users |
| `trainingService`, `trainingApplicationService` | courses, enrollments |
| `paymentService` | payments, transactions, refunds |
| `jobsService` | jobs, job applications |
| `partnersService` | partnerships |
| `contactInquiryService` | contact inquiries |
| `newsletterService` | newsletter |
| `blogService`, `galleryService`, `projectsService`, `projectRequestService`, `faqService`, `testimonialsService` | matching areas |
| `contentService`, `heroService` | CMS items/pages |
| `impactService`, `metricsService` | impact — **broken / mock (Q-001)** |
| `settingsService`, `emailService` | settings, SMTP, email addresses/templates |
| `dashboardService` | dashboard numbers, pending actions |
| `activityLogService` | activity logs (super admin) |
| `emailNotificationService` | no-op; the backend sends emails (D-008, C-006) |

## The five states (D-021)

Every data area shows loading (delayed grey skeleton), empty (one sentence, one action), error (plain words, reference
code, Try again), populated and offline (banner; network buttons greyed out). Use `DataState` and friends from
`src/components/states/`; rules, pattern and checklist: [guides/five-states.md](guides/five-states.md).

## Where the admin is served

`App.jsx` shows the admin portal when the host name starts with `admin.` or `admin-` (`admin.zyratechhub.com` = live,
`admin-staging.zyratechhub.com` = staging); every other host shows the public site. Locally, open `/admin`. Branches and
domains: `guides/staging.md` → Website branches.

## Admin access in the UI

`ProtectedRoute` lets in only logged-in admins **and, by page address, only those whose permission key opens that page** (`src/utils/adminAccess.js`, D-023; no key → "You don't have access to this section"). The admin navigation (left rail, top-bar tabs and phone menu, all from `components/admin/layout/adminNav.js` — add a new admin page there) and the dashboard cards hide what the admin cannot open; use `useAdminAccess()` (`can('key')`, `canPath('/admin/…')`) in new code. **The backend still checks every request** — hiding is only for the admin's comfort. Add a new admin page → add its path to `ADMIN_ACCESS_RULES`. To see who created or last edited a record: add `<ActivityPanel entity="<Model>" entityId={id} />` (`components/admin/common/ActivityPanel.jsx`, super admin only; shows avatar via `UserAvatar`, name, department and time). It is on the course, blog, job, project, transaction (keyed by its reference), job application, course application and project request detail pages. When someone accepted, rejected, approved or refunded the record, a "Last decision by" line names them and the word they chose. It is also on the gallery album edit page and the partnership application details window. To see or change what one admin can open: Administrators → shield button (`AdminAccessModal`); it needs a reason and the server logs it. The Access screen has **presets** (`ROLE_PRESETS` in `adminAccess.js`: Media = content, blog_articles, gallery; Training = training_courses, enrollments; CAO = jobs, job_applications, partnerships, messages; Software = projects). A preset only ticks the switches; the admin is changed when the super admin saves with a reason.

**Analytics and Reports (C-024).** Both pages read `services/analyticsService.js` → `GET /admin/analytics/overview` (super admin): revenue, payments, courses and course applications (with the top 5 courses), jobs, projects, partners and staff counts from our own records. Reports adds a CSV download (`utils/overviewCsv.js`). Visitor figures will come from Google Analytics 4 (C-048).

**Cookie notice and Google Analytics 4 (C-048).** `components/CookieConsentBanner.jsx` shows DIDY's approved wording with Accept / Decline (stored as `zt_cookie_consent_v2`). `utils/analytics.js` loads GA4 only when the build has `VITE_GA_MEASUREMENT_ID` **and** the visitor accepted; `components/AnalyticsTracker.jsx` sends a page view on each route change. Both render on the public site only, never on admin hosts.

**Impact (Q-001).** `services/impactService.js` talks to the backend Impact tables: Admin → Impact has two tabs, *Figures* (label, value, suffix, description, position; shown on `/impact` in order, reorder with the arrows) and *Stories* (title, story, person, role, photo upload, Draft/Published; published ones show on `/impact`). Needs the `content` key. `metricsService.js` and the mock data were removed.

**Assigned records (D-023 phase 4).** Job applications and course applications can be assigned to one admin. Super admins see an *Assigned to* column, an *Unassigned* filter, tick boxes with a bulk *Assign selected* bar (`components/admin/assignment/`, `services/assignmentService.js`) and an *Assigned to* card on each detail page. Admins see none of these controls: the server returns them only the records assigned to them.

## Build settings

| Variable | Set by | Value |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Amplify branch variable → `amplify.yml` → `.env`; locally `.env.local` | `main`, `production`: `https://api.zyratechhub.com/api`; `dev`: `https://staging-api.zyratechhub.com/api`; local: `http://localhost:5000/api`. `vite.config.js` passes it to the code as `__API_BASE_URL__` (D-020) |
| `VITE_ENABLE_DYNAMIC_API` | `amplify.yml` | `true` |
| `VITE_APP_NAME`, `VITE_APP_URL` | `amplify.yml` | app name; site URL per branch |

## Scripts

`npm run dev` (Vite) · `npm run build` (sitemap + build) · `npm run lint` · `npm test` (Vitest) · `npm run preview`.
Image helpers: `optimize-images`, `webp-migration`.

## Clean-up items in this repo

Stray files in the root (build logs, `temp_*.jsx`, `update*.py`, `.bak`) — C-017. Dead service functions — C-007.
Token logging in `api.js` — C-014. Admin Analytics still reads course figures from
`src/data/trainingCourses.js` (sample data), not the API — C-024. The dashboard (`pages/admin/dashboards/AdminOverview.jsx`,
cards in `components/admin/dashboard/overview/`, helpers in `utils/dashboardOverview.js`) uses real figures only — C-067.
