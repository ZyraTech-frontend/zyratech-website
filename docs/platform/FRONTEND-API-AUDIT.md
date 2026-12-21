# Frontend ↔ API audit (2026-12-12)

Every API call in the frontend (`src/**/*.js(x)`) was matched against the backend's 186 routes (`API-REFERENCE.md`).
**300 calls in 33 files:** 248 matched first time; the other 52 were checked by hand. Every real mismatch was in
`src/services/`. Pages and components call services, not URLs, so fixing a service fixes every screen that uses it.

## Fixed (2026-12-12; in your working copy, not yet committed and pushed)

| File | Problem | Fix |
| --- | --- | --- |
| `src/services/jobsService.js` → `updateApplicationStatus` | Called `PATCH /admin/job-applications/:id` (no such route) with `{status, notes}`; the UI status "hired" is rejected by the backend | Calls `PUT /admin/job-applications/:id/status` with `{ status, reviewNotes }`; maps hired/accepted → `approved`, shortlisted/reviewed → `pending` (D-011) |
| `src/services/emailNotificationService.js` | 13 calls to `/api/email/*`; none of these exist, so they failed quietly. The backend already sends every one of these emails | All methods are now no-ops that resolve `{ handledByBackend: true }`; same names, so callers keep working. The header maps each email to the endpoint that sends it (D-008). Removing the calls is C-006 |
| `src/services/activityLogService.js` | Hard-coded `https://api.zyratechhub.com/api/admin/logs`, so local and staging builds always hit production | Uses `VITE_API_BASE_URL` (falls back to production) |
| Backend `src/modules/payments/routes.ts` | `GET /admin/transactions/export/csv` was registered after `/:reference`, so "export" was read as a payment reference | Export route moved above `/:reference` (D-010) |
| `zyratech-postman-collection.json` (both repos) | The old collection had about 100 requests, many at old paths (`/users/profile`…) | Regenerated: 187 requests in 25 folders, bearer `{{accessToken}}` set by the login request. Environments: `zyratech-production` / `zyratech-local` (backend repo) |

## Not fixed: needs a decision

| Area | What's wrong | Question |
| --- | --- | --- |
| Impact admin (A-screens `/admin/impact*`) | `ImpactManagementPage` calls `contentService.getImpactMetrics/getImpactStories`, which don't exist. The form pages use `impactService.js`, which returns mock data (API calls commented out, wrong paths `/api/impact/...`). The backend has `/admin/impact/metrics|stories` with a simpler shape. The public `/impact` page reads CMS items, not `GET /impact` | **Q-001** |
| QA content (`/admin/content/quality-assurance`) | `contentService.updateQA` sends `PUT /admin/content/items` with no id, so it always fails. The page data is shaped like a page (`hero, intro, tools, features, faq`) | **Q-002**. Recommended: `GET/PUT /admin/content/pages` `{ section: 'qa', content }` and public `GET /content/pages/qa` |
| Tracking and reports screens | Hard-coded mock data, no API | **Q-009** |

## Dead code: functions with no backend route (none are called by live screens)

| Service | Functions / paths | Action |
| --- | --- | --- |
| `authService.js` | register, verify-email, resend-verification, oauth google/github/linkedin | Delete — admins only, no sign-up (C-007) |
| `settingsService.js` | `/users/settings`, `/users/settings/privacy` | Delete (C-007) |
| `userService.js` | `changeUserRole` (`PATCH /admin/users/:id/role`, used only by a `usersSlice` thunk); `getActivityLogs` (`/admin/activity-logs`) | Use `PUT /admin/users/:id/permissions`; logs → `activityLogService` (C-007) |
| `faqService.js` | `PATCH /faq/:id/views`, `/helpful` | Delete, or add backend routes if wanted (C-007) |
| `galleryService.js` | `GET /gallery/albums/:id/images`, `/gallery/search` | Use `GET /gallery/albums/:id` (C-007) |
| `trainingService.js` | `getCourseEnrollments`, `updateEnrollmentStatus` (PATCH), `deleteEnrollment` | Use `trainingApplicationService` (`PUT /admin/enrollments/:id/status`) (C-007) |
| `metricsService.js` | `/impact/summary` | Part of Q-001 |

## Checked and fine (false alarms from the matcher)

URLs built by joining strings (`'/admin/contact-inquiries/' + id + '/reply'`), literal segments that look like `:param`
(`/admin/newsletter/campaigns`), testimonials building their URL at run time, and `activityLogService` calling `api.get('/')`
on its own axios instance.

## Other findings

- `src/services/api.js` logs token prefixes to the console (C-014) and quietly rewrites `staging-api.zyratechhub.com` to
  production (Q-004).
- Tokens live in `localStorage` (C-013).
- `src/utils/permissions.js` uses old role names, not the backend permission keys (C-011).

## Re-running the audit

The matcher compares the `api.get/post/put/patch/delete(...)` calls in `src/` with `backend_eps.json` from
`tools/extract_routes.py`. Re-run it after big API changes. Treat a "no route" result as something to check by hand, not as proof.
