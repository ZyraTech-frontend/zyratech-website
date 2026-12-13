# Status — 2026-12-13

Full detail: [PROGRESS.md](PROGRESS.md).

**Overall:** Two environments now run side by side. **Production:** admin `admin.zyratechhub.com` + API
`api.zyratechhub.com`. **Staging:** `dev.zyratechhub.com` + `admin-staging.zyratechhub.com` + `staging-api.zyratechhub.com`
(full data copy). The public site is not yet cut over to `zyratechhub.com`.

## Done this week
- API moved to the new Azure student subscription: App Service `zyratech-api-v2` (Austria East), GHCR image, CI/CD green,
  custom domain + free TLS certificate, 47 app settings. The old app is no longer used. (D-001…D-005, D-009)
- Frontend ↔ API audit: 3 services fixed, backend CSV export route fixed, Postman collection regenerated (187 requests).
- Staging environment live (API, database copy, domain, TLS) and the admin split into production/staging (D-015–D-020).
- The five states (loading, empty, error, populated, offline) built for website and admin (D-021); on staging as `0ebcf87`.
- This documentation set (`docs/platform/` in both projects), with generators in `tools/`.
- Permissions by section (D-023), accountability on every record, role presets and assigned records for job and course applications (D-024); on staging via `dev`. Production unchanged.

## Works
Training applications and payments, project requests and deposits, jobs, partnerships, contact/messages, newsletter, blog,
gallery, FAQ, testimonials, CMS sections, admin users/permissions, settings, activity logs, refunds.

## Broken or incomplete
- ❌ Impact admin and `/impact` data source (Q-001)
- ❌ QA page save (Q-002)
- ❌ Reports and tracking screens show mock data (Q-009)
- ⚠️ Analytics page and regular-admin dashboard partly use sample data (C-024)

## Next
1. **Production is frozen until DIDY says so (D-022).** Five states are live on staging (`0ebcf87`): try them on admin-staging. The `dev` → `production` merge (C-031, C-035) waits for DIDY's go.
2. `git pull` both repos before committing local work (C-029 backend, C-030 frontend). Add Paystack test keys in
   admin-staging and run the SmokeTest on staging (C-025). Production release only on DIDY's go (D-022).
3. C-001 — commit and push today's changes (frontend + backend), let CI deploy, run the SmokeTest.
4. Q-003 — test the Paystack and SMTP settings after the deploy.
5. Decide Q-001, Q-002, Q-006, Q-009, then fix them (C-021).
6. C-014 security cleanup in `api.js`.
7. Plan the production cut-over (Q-005, C-002).
