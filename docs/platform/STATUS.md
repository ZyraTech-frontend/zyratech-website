# Status — 2026-12-13 (review)

Full detail: [PROGRESS.md](PROGRESS.md). Open work: [CARRY-FORWARD.md](CARRY-FORWARD.md), [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md).

**Overall:** the platform works end to end on **staging**, which now carries all of this week's work. **Production is
frozen (D-022)** and is still on the older build: backend `main` `0c6e934`, frontend `main` `3977262` and `production`
`928b1eb` (2026-12-21). The public site is not yet cut over to `zyratechhub.com`.

| | Production | Staging |
|---|---|---|
| Admin | `admin.zyratechhub.com` (frontend `production`) | `admin-staging.zyratechhub.com`, `dev.zyratechhub.com` (frontend `dev`) |
| API | `api.zyratechhub.com` (`zyratech-api-v2`, backend `main`) | `staging-api.zyratechhub.com` (`zyratech-api-staging`, backend `dev`) |
| Database | Supabase live | Supabase `zyratech-staging` (full copy of live data; treat as real personal data) |

## Achieved
- **Hosting:** API on the new Azure subscription (GHCR image, CI/CD, TLS); separate staging API, database, storage and
  domains; admin split into production and staging builds (D-001…D-005, D-009, D-015…D-020).
- **Release safety:** production freeze with a push guard and deny rules (D-022); one-branch-per-task workflow and commit format.
- **Five UI states** (loading, empty, error with reference, populated, offline) on about 60 screens (D-021).
- **Permissions by section (D-023):** every admin read and write route checks the module's key on the server; sidebar,
  pages, dashboard and buttons follow the same keys; Access screen with reasons; role presets (Media, Training, CAO, Software).
- **Accountability (D-024):** every staff create, edit, delete and decision (approve, reject, refund, reply, publish)
  is logged automatically; detail pages show *Created by*, *Last edited by*, *Last decision by* with a profile
  picture and the full history (super admin only). Payments and refunds included.
- **The Software team runs the email setup; Paystack is super admins only (D-028, C-138, 2026-12-26, on staging).**
- **Refunds are visible (C-137, 2026-12-26, on staging):** every super admin is emailed when a refund is sent.
- **Gallery redesigned (C-144), partnership details as a page (C-145), newsletter writing page with templates and our branding (C-146); 2026-12-26, in review.**
- **HR writes to the person from the payment page; they get it by email (C-143, 2026-12-26, on staging).**
- **HR can choose "No refund" with a reason (C-142, 2026-12-26, on staging).**
- **HR is told about every payment, rejection and refund to send (C-141, 2026-12-26, on staging):** a bell in the admin, a "Refund needed" list on Payments, and an email.
- **HR (CAO) handles payments until there is a finance manager (D-029, C-139, 2026-12-26, on staging).** Email to HR for each course payment: C-140, on staging.
- **Teams work on applications without waiting (D-027, C-136, 2026-12-26, on staging):** CAO and Training see and decide every application as it arrives; assigning is removed.
- **Fixes:** CSV export route, 3 frontend services, uploaded-file links on staging (C-045), dashboard revenue leak (C-042).
- **Admin and payment screens redesigned on staging (C-067…C-072, 2026-12-17/18):** dashboard and navigation, payment
  receipt, verify and summary screens, admin payment details, the Projects screens (C-072), Administrators, Activity logs, Contact inquiries and Partnerships (C-073), the deposit page (C-074), the Payments list (C-075), the sign-in screens (C-076), Jobs (C-077), the Blog, admin and public (C-079; article page rebuilt C-081), Newsletter, Email templates and My profile (C-082), and Training courses and Course applications (C-085), the home hero photo crop (C-084), and the Insights screens (C-087).
- **GA4 funnel (C-089, merged into `dev`):** website sends consent-gated sign-up funnel events; API has a read-only super-admin GA4 route.
- **Website analytics & User journeys wired to GA4 (C-090, 2026-12-19):** both screens call the GA4 route and fall back to the sample banner until `configured:true`. Waiting for DIDY to set `GA_SERVICE_ACCOUNT_JSON` on staging for real numbers to appear.
- **Application draft consent checkbox (C-092, 2026-12-19):** the course application form now saves an in-progress application to the API (C-091) once the visitor ticks the opt-in consent checkbox. Abandoned forms screen and the recovery email itself are still not built.
- **Two-factor sign-in made compulsory for every admin, including super admin (C-093, 2026-12-19):** sign-in now forces an admin without 2FA into a setup step (scan a QR code, confirm a 6-digit code) right after password-change and before KYC, with no skip; the API's existing TOTP routes were already built but unused. Known gap: an admin already signed in with a valid token isn't forced into it until their next sign-in.
- **Media handles all partnership work, not CAO (D-026; C-131 and C-132 on staging, 2026-12-26):** access bundles changed; partnership messages from the contact form go to the partnerships address too.
- **Public course, job, blog, gallery and project pages show at once when going back (C-134, 2026-12-26, on staging).** Home page and returning to the same place on the page: C-135, on staging.
- **Contact messages belong to CAO (HR) only (C-133, 2026-12-26, on staging).**
- **Each team owns its page and uploads (C-130, 2026-12-26, on staging):** Projects page to Software, Jobs page to CAO; project picture upload and editing fixed.
- **Admin lists show at once when you go back (C-129, 2026-12-26, on staging):** kept in Redux, refreshed behind the scenes, emptied at sign-out.
- **Training pages belong to the Training team (C-128, 2026-12-26, on staging):** Training > Page text; Media no longer changes them.
- **All public pictures editable, and uploads made light (C-127, 2026-12-26, on staging).**
- **Redis cache for public pages (C-125) and lighter pictures (C-126), 2026-12-26, on staging.**
- **Release checklist written (C-124, 2026-12-25):** kept in the API repository only.
- **Five wrong tries deactivate an admin's account and email the super admins (C-123, 2026-12-25, on staging).**
- **Full activity history, search and failed sign-ins (C-122, 2026-12-25, on staging).**
- **Exact locations in the activity log are removed after 90 days (C-121, 2026-12-25, on staging).**
- **Actual location, device and network in the activity log; location required to sign in (C-120, 2026-12-25, on staging).**
- **Super admins can change an admin's sign-in email (C-119, 2026-12-25, on staging).**
- **Admins set their own phone number (C-118, 2026-12-25, on staging).**
- **Waiting: DIDY tests staging when he has time (C-117). No production release before that.**
- **Unproven claims reworded, Jobs buttons fixed (C-116, 2026-12-25, on staging).**
- **Google titles and remaining page words (C-115, 2026-12-25, on staging):** also editable in Page text; two untrue claims removed.
- **Page text editor (C-114, 2026-12-25, on staging):** the words, pictures and links on the other public pages can be changed in one place, with a live preview.
- **About page editor (C-113, 2026-12-25, on staging):** every section of the public About page can be changed, hidden or put back, with a live preview.
- **Top menu in Settings (C-112, 2026-12-25, on staging):** super admins change, reorder and hide the items of the public top menu.
- **Website details in Settings (C-111, 2026-12-25, on staging):** super admins change the logo, name, phone, address, social links and footer; the website and emails follow.
- **Course fees online only (C-110, 2026-12-25, on staging):** no price, no publishing; no online payment, no approval.
- **Unpaid course applications (C-109, 2026-12-25, on staging):** labelled in the admin and cannot be approved.
- **Apply and pay in one go (C-108, 2026-12-25, on staging):** a course payment needs an application from the last 60 minutes; a failed payment can be retried.
- **Application deadline for jobs (C-106, 2026-12-25, on staging):** late applications are refused and visitors sent back with the reason. **Courses and internships (C-107, on staging):** the same clear message.
- **Email editor in Settings (C-105, 2026-12-25, on staging):** super admins edit the wording of every email on the branded email itself, with preview, test email and brand settings.
- **Newsletter templates permission bug fixed (C-094, 2026-12-19):** Media admins (`content` permission) couldn't open or manage newsletter templates at all, because the route only accepted `settings`. The API's `checkPermission` now takes `settings` or `content` for this module; the page's "need permission" messaging updated to match.
- **Sitemap now lists real blog articles and jobs (C-080, 2026-12-19):** `scripts/generate-sitemap.js` fetches `GET /blog/articles` and `GET /jobs` at build time instead of the old hard-coded sample job list (deleted, it was unused elsewhere); falls back to the static routes only if the API can't be reached during the build. Not verified end-to-end in the sandbox (no network route to the real API there) - please confirm on the next deploy.
- **Projects page "Projects Delivered" is a real count (Q-011, 2026-12-19):** `NewProjectsHero.jsx` now reads the live total from the public Projects API instead of a hardcoded 50 (falls back to 50 on any error). "Student Success" (100%) and "Weeks Delivery" (2-8) stay as fixed marketing figures - no real metric for either exists yet; see Q-011.
- **Dashboard over-fetching, mostly fixed (C-098, PR #211, 2026-12-25):** most lists (users, active jobs, contact inquiries, newsletter subscriptions, gallery, partnerships, enrollments, job applications, project requests) are now a small preview page with counts from `pagination.total` (plus small status probes where a breakdown is needed). The monthly-trend charts and all-time rankings that used to require the full row set now come from four new `zyraSver` `/trends` endpoints (enrollments, job applications, project requests, blog articles), each permission-gated and 60s-cached server-side; if a trend call is unavailable the dashboard loads the full list and works the charts out as before. Transactions, courses, blog articles and projects still load large lists. See C-098 in CARRY-FORWARD for detail.
- **Abandoned forms is real (C-102, 2026-12-25):** real unfinished course applications and a working reminder button, instead of samples.
- **Two-factor recovery (C-100, 2026-12-25, on staging):** recovery codes, sign-in without the phone, and a super admin reset.
- **Docs:** this set, identical in both repos, with generators (API reference, data contract, Postman).

## Main endpoints (193 in total, all listed in [API-REFERENCE.md](API-REFERENCE.md))
| Area | Public | Admin (key) |
|---|---|---|
| Sign-in and profile | `/auth/*` (19: login, 2FA, refresh, reset, profile, KYC) | — |
| Training | `GET /training-courses`, `POST /training/applications` | courses (`training_courses`), `/admin/enrollments` (`enrollments`) |
| Payments | `/payments/*` (Paystack init, verify, webhook) | `/admin/transactions` incl. refund and CSV (`transactions`) |
| Jobs | `GET /jobs`, `POST /jobs/applications` | `/admin/jobs` (`jobs`), `/admin/job-applications` (`job_applications`) |
| Projects | `GET /projects`, project requests + deposits | `/admin/projects`, `/admin/project-requests` (`projects`) |
| Partnerships | apply, list | `/admin/partnerships` (`partnerships`) |
| Messages | contact form | `/admin/messages`, `/admin/contact-inquiries` (`messages`) |
| Content | blog, gallery, FAQ, testimonials, CMS, newsletter | same, plus email templates/addresses and settings (`content`, `blog_articles`, `gallery`, `settings`) |
| Staff | — | `/admin/users` (super admin) incl. KYC review (C-078), `/admin/logs` incl. per-record history (super admin) |

## Broken or incomplete
- ❌ Impact admin and `/impact` data source (Q-001, C-021)
- ❌ QA page save (Q-002, C-021)
- ❌ Reports, user journeys, abandoned forms and website analytics show sample data (Q-009)
- ⚠️ Analytics page partly uses sample course data (C-024); the dashboard shows real figures only (C-067)
- ⚠️ Applications created before 2026-12-13 have no history (C-044)
- ⚠️ Files uploaded on staging before the storage fix need a re-upload (C-045)

## Improvements, by priority
**High (security, before production)**
1–5. ✅ Done on `dev` 2026-12-13/14: token logging (C-014), SES signature check (C-015), committed `.env` (C-032), public partnership fields (Q-007), email fallbacks (C-022), and sign-in tokens moved to an httpOnly cookie (C-013, D-025).

**High (release)**
6. Staging real email for public testing: working since 2026-12-14 (C-046); switch off with `EMAIL_SENDING_DISABLED=true` when testing ends.
7. Branded, editable emails: contact emails (#53) and 25 more emails (payments, refunds, jobs, courses, projects, partnerships, newsletter, accounts) on branches; editor page next (C-049). Follow-up: unsubscribe page (C-050). Staff temporary-password emails kept by decision (C-051). Staging email test done 2026-12-16; bugs it found fixed on branches (C-052, C-053); course emails now go out only after payment, with the payment details (C-054), and payment emails are kept in the database until sent (C-055). Security scan 2026-12-17: 1 critical, 5 high, 4 medium and several low issues fixed on branches (C-056 to C-059); follow-ups C-060 (agreed project price) and C-061 (move older documents to private storage).
6b. Production release of this week's work, only on DIDY's written go (D-022, C-031): run the migration through the deploy,
   check each real admin's keys (C-041 c).
7. Decide Q-001 (Impact) and Q-002 (QA), then fix them (C-021).
8. Cut over the public site to `zyratechhub.com` (Q-005, C-002, C-034).

**Medium**
9. ✅ C-013 done on `dev` (see 1–5).
10. C-004 / C-026 — Supabase free tier pauses idle projects; upgrade or keep them active, and add monitoring.
11. C-005 / C-027 — renew the GHCR pull token before it expires; use a dedicated token for staging.
12. C-024 / Q-009 — replace sample data on Analytics and Reports with real figures or a real analytics source.
13. C-041 (a) — "effective access" view and per-person key toggles on the admin user screen.
14. C-044 (b, c) — log file downloads and sensitive reads; add retention and export for the activity log.

**Low (clean-up)**
15–16. ✅ Clean-up done on `dev` 2026-12-14 (C-017, C-020, C-023, C-037). Left: `DIAG` lines in `amplify.yml` (C-033).
17. Unmounted `refund.routes.ts` (C-009, C-043); dead frontend services (C-006, C-007); money as integer pesewas (C-010, Q-008).

## Checks run for this review (2026-12-13)
`dev` in both repos: backend CI green; frontend build, lint 0 errors, tests pass apart from the 2 known (C-037);
`npm audit --audit-level=high --omit=dev` backend: 0 vulnerabilities. Production branches unchanged.
