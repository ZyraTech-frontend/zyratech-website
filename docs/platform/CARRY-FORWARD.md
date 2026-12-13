# Carry-forward (C-###)

Known work for later. **Rows are never deleted**: set Status to Done with the date and the commit.

| ID | Item | Area | Priority | Status |
| --- | --- | --- | --- | --- |
| C-001 | Commit and push the 2026-12-12 changes: frontend `jobsService.js`, `emailNotificationService.js`, `activityLogService.js`, Postman files, `docs/platform/`; backend `payments/routes.ts`, Postman collection and environments | Both | **High** | Open |
| C-002 | Production cut-over: set API `FRONTEND_URL=https://zyratechhub.com`, check CORS, Paystack callback URLs and email links, then run the SmokeTest on production | Ops | High | Open (Q-005) |
| C-003 | Azure budget alert (~USD 15/month) on the student subscription | Ops | Medium | Open |
| C-004 | The Supabase free tier pauses an idle project, and the API then fails with "tenant not found". Upgrade, or keep it active, and add it to monitoring | Ops | Medium | Open |
| C-005 | The GitHub token App Service uses to pull from GHCR (`read:packages`) expires. Note the expiry date, renew it before then, and update App Service → Deployment Center | Ops | High | Open |
| C-006 | Remove the no-op `emailNotificationService` calls from `LoginPage`, `ContactHero`, `JobApplicationForm`, `NewsletterHero`, `partnership/apply.jsx`, then delete the service | Frontend | Low | Open |
| C-007 | Delete the dead service functions listed in `FRONTEND-API-AUDIT.md` (auth register/oauth, users settings, changeUserRole, faq views/helpful, gallery search, training enrollments) | Frontend | Low | Open |
| C-008 | Update the stale header comments in backend `src/routes/index.ts` (old paths) | Backend | Low | Open |
| C-009 | Delete or mount `src/shared/routes/refund.routes.ts` (currently not used) | Backend | Low | Open |
| C-010 | Move money fields from Float cedis to integer pesewas | Backend | Low | Open (Q-008) |
| C-011 | Make `src/utils/permissions.js` use the backend permission keys (`02-users-roles.md`) | Frontend | Medium | Done 2026-12-13 for admin pages: `src/utils/adminAccess.js` (D-023); the old role list in `permissions.js` still serves a few helpers |
| C-012 | Backend repo: 49 old docs deleted locally but not committed; `.editorconfig` modified. Commit the deletions (they are replaced by these docs) or restore them | Backend | Low | Open |
| C-013 | Move tokens from `localStorage` to httpOnly cookies (XSS hardening) | Both | Medium | Open |
| C-014 | Remove token logging and the staging→production URL rewrite from `src/services/api.js` | Frontend | **High** | Open |
| C-015 | Fully verify AWS SNS message signatures on `POST /webhooks/ses` (there is a TODO in `sesWebhook.controller.ts`); for now anyone can post fake email events | Backend | Medium | Open |
| C-016 | Fix the remaining moderate `npm audit` findings (backend and frontend) | Both | Low | Open |
| C-017 | Clean up stray files in the frontend repo root (build logs, `temp_*.jsx`, `update*.py`, `.bak` files) | Frontend | Low | Open |
| C-018 | Remove the unused GitHub secrets `STAGING_AZURE_*` (backend repo) | Ops | Low | Superseded 2026-12-12: these secrets are reused for the new staging app (D-015) |
| C-019 | The old Azure subscription (Azure for Students, disabled) will be deleted automatically; confirm nothing is left in it | Ops | Low | Open |
| C-020 | Frontend CI: the lint step `npx eslint . --quiet \|\| true` never fails, so keep only `npm run lint` | Frontend | Low | Open |
| C-021 | Fix the Impact admin (Q-001) and QA save (Q-002) once they are decided | Frontend | **High** | Open |
| C-022 | `email.service.ts` falls back to a personal mailbox when `CAREERS_TEAM_EMAIL` / `TRAINING_TEAM_EMAIL` are empty. Replace it with a company address, or fail loudly | Backend | Medium | Open |
| C-023 | Delete backup/temp files in the backend (`*.backup`, `*.tmp`, `*.fancy-backup`, `encryption.service.ts.test`) | Backend | Low | Open |
| C-024 | Admin Analytics page and regular-admin dashboard use sample course data from `src/data/trainingCourses.js`; switch to API figures (`/admin/analytics/dashboard`, `/admin/training-courses`) | Frontend | Medium | Open |
| C-025 | Finish the staging setup (**backend done 2026-12-12**, see `guides/staging.md` → Setup status). Was: Supabase S3 keys + DB URLs → run `03-setup-staging.sh`; Route 53 records; `04-bind-staging-domain.sh`; push the workflows and create the `dev` branch (backend); run **Copy production DB to staging**; push `amplify.yml` + `api.js` to `dev` (frontend); Paystack test keys in the staging admin (`guides/staging.md`) | Ops | **High** | In progress: frontend switch and admin split **done** (D-019, D-020). Only the Paystack test keys and the staging SmokeTest remain |
| C-026 | Wake staging up when Supabase pauses it after a quiet week (dashboard → Resume) | Ops | Low | Ongoing |
| C-027 | Staging pulls its image from GHCR with the GitHub CLI token from the Cloud Shell sign-in (`afedi-9`). Replace it with a dedicated fine-grained token (read:packages) or a deploy bot, and record its expiry (same as C-005) | Ops | Medium | Open |
| C-028 | The production `DIRECT_URL` GitHub secret ends with a line break. Re-save it without the trailing newline (the copy workflow works around it) | Ops | Low | Open |
| C-029 | `main` and `dev` of the backend changed on GitHub on 2026-12-12 (workflows, `dev` merge). Run `git pull` on both branches locally **before** committing the local changes from C-001 | Backend | **High** | Open |
| C-030 | The frontend `dev` and `production` branches changed on GitHub on 2026-12-12 (`amplify.yml`, `App.jsx`, `api.js`, `activityLogService.js`, `vite.config.js`). Run `git pull` on both locally; the local `amplify.yml`/`api.js` edits are an older version, and the local `activityLogService.js` change from C-001 must be merged with the GitHub one | Frontend | **High** | Open |
| C-031 | Bring `production` up to date with `dev` (the `__API_BASE_URL__` fix and the activity-log fix are only on `dev`). Check admin-staging first, then merge `dev` → `production`; confirm the build log says `API = https://api.zyratechhub.com/api` | Frontend | **High** | Open |
| C-032 | The frontend repo has a committed `.env` (live API). Builds overwrite it, but remove it from git and keep only `.env.example` | Frontend | Low | Open |
| C-033 | Remove the `DIAG` lines from `amplify.yml` once a few builds look right; drop the now-misleading `Environment VITE_API_BASE_URL` console log in `api.js` | Frontend | Low | Open |
| C-035 | Push the five-states change (D-021) to the frontend `dev` branch: `five-states.patch` (applies on `ed55fdc`), then check admin-staging and dev with the checklist in `guides/five-states.md`, then merge `dev` → `production` (with C-031) | Frontend | **High** | Pushed 2026-12-12 as `0ebcf87` on `dev`; checked live on admin-staging and dev (staging API, offline banner, greyed submit). Left: merge `dev` → `production` |
| C-036 | Five states not yet on: testimonial and FAQ edit forms, admin profile, home marketing sections (hero, partners, testimonials, benefits, about quote) | Frontend | Medium | Open |
| C-037 | `partnership/apply.test.jsx`: 2 tests look for the text "Contact Person Details" that the form no longer shows; update the tests. (Contact and partnership tests also needed a Redux `Provider`, fixed in the five-states change.) | Frontend | Low | Open |
| C-038 | ~~Turn on GitHub branch protection~~ **Closed 2026-12-13:** not available on the GitHub Free plan for private repos. Replaced by the agent guard in `.claude/settings.json` and `.githooks/pre-push` (see `guides/workflow.md` §1). Revisit if the org moves to GitHub Team (then add branch rules for the frozen branches) | Ops (DIDY) | Medium | Closed |
| C-040 | On every clone/PC run `git config core.hooksPath .githooks` so the pre-push guard is active (the Claude Code deny rules in `.claude/settings.json` need nothing). Optional safeguard still open: turn off auto-deploy for the frozen branches (Amplify auto-build for `production`/`main`; manual trigger for the live-API deploy job) — only on DIDY's written go | Ops (DIDY) | Medium | Open |
| C-039 | Each developer runs `git config commit.template .gitmessage` once in each repo | All | Low | Open |
| C-034 | Go-live of the public site: point `zyratechhub.com`/`www` at `production` (or merge into `main`), together with C-002 | Ops | Medium | Open |
| C-041 | Admin visibility (D-023) — **phases 2-3 done on branch `feat/admin-access-by-permission`** (sidebar, page guard by address, dashboard cards and data follow the admin's keys; buttons need no change because the read key is the write key). **Still open (phase 4):** an "effective access" view and key toggles on the admin user screen with a reason and activity-log entry; roles as presets; record-level assignment. Check each current admin's keys on staging first | Dev | **High** | In progress |
| C-042 | ~~Dashboard stats returned revenue to any admin~~ **Done 2026-12-13:** `GET /admin/analytics/dashboard` now needs `transactions` (super admins pass) | Dev | Medium | Done |
| C-043 | `src/shared/routes/refund.routes.ts` is not mounted anywhere and its approve/reject use only an admin-role check (no `transactions` key). Delete it or add the key before it is ever mounted | Dev | Low | Open |
| C-044 | Accountability (who did what): staff writes are logged automatically; per-record history endpoint added. **Open:** (a) records created before 2026-12-13 have no history; (b) admin **reads** and file downloads are not logged; (c) the activity log has no retention rule or export yet; (d) "created by / updated by" columns on records were not added (needs a Prisma migration, DIDY to decide); (e) a staging check that every module's writes appear in the log | Dev | Medium | In progress |
