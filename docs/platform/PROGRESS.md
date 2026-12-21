# Progress report — what is done, what works, what needs doing

**Date:** 2026-12-12 · **Covers:** backend (`ServersideZyraTech`) and frontend (`ZyraTech-website`, website + admin dashboard).
Legend: ✅ done and working · ⚠️ works, but has a known issue · ❌ broken or not built · 🔲 to do.

## 1. Done and working

### Hosting and delivery
| Item | Project | State |
| --- | --- | --- |
| API moved to the new Azure student subscription (`zyratech-api-v2`, Austria East, B1) | Backend | ✅ |
| CI/CD: build → security audit → typecheck → migrations → GHCR image → Azure deploy, green on `main` | Backend | ✅ |
| `api.zyratechhub.com` on Route 53 + free auto-renewing TLS certificate | Backend | ✅ |
| 47 production settings set; new JWT secrets | Backend | ✅ |
| Database (Supabase) restored and connected; migrations applied | Backend | ✅ |
| Website on AWS Amplify: staging `dev.zyratechhub.com` live for testing | Frontend | ✅ |
| Admin split: `admin.zyratechhub.com` (branch `production`, live API) and `admin-staging.zyratechhub.com` (branch `dev`, staging API) | Frontend + Backend CORS | ✅ (D-019, D-020) |
| Frontend CI (lint + build on `main`/`dev`) | Frontend | ✅ |

### Features (backend endpoint + frontend screen both working)
| Area | Public website | Admin dashboard |
| --- | --- | --- |
| Training courses and applications | ✅ browse, apply | ✅ courses CRUD, approve/reject |
| Payments (Paystack) | ✅ course fee, project deposit, verify, receipt email | ✅ transactions, receipts, refunds |
| Jobs | ✅ list, apply with CV | ✅ listings, applications (status fix waiting to deploy) |
| Partnerships | ✅ apply | ✅ review |
| Projects and project requests | ✅ showcase, request, deposit | ✅ manage |
| Contact and messages | ✅ contact form | ✅ inbox, reply by email |
| Newsletter | ✅ subscribe/unsubscribe | ✅ subscribers, campaigns |
| Blog, gallery, FAQ, testimonials | ✅ read | ✅ manage with uploads |
| CMS sections (hero, services, benefits, about, partnership, work-with-us) | ✅ | ✅ |
| Admin accounts, departments, permissions, 2FA, sessions | — | ✅ |
| Settings (Paystack test/live, SMTP, email addresses, templates, maintenance mode) | — | ✅ |
| Activity logs (super admin) | — | ✅ |
| Emails via AWS SES + delivery tracking + 5-minute retry job | ✅ | ✅ |

### Done this session (2026-12-13)
- ✅ **Permissions by section** (D-023): server read checks, sidebar and page guard, dashboard, Access screen with reasons.
- ✅ **Accountability** (D-024): every staff write and decision is logged; detail pages show who created, last edited and last decided, with a profile picture; payments and refunds included; fixed uploaded-file links on staging (C-045).
- ✅ **Role presets** (Media, Training, CAO, Software) on the Access screen.
- ✅ **Assigned records**: a super admin assigns job and course applications; admins see only theirs. Migration ran on staging with the deploy; production not touched.

### Done this session (2026-12-12)
- ✅ Full API check of the frontend against the backend (300 calls); 3 frontend services fixed and the backend CSV export
  route fixed. **These are saved on your PC but not committed yet.**
- ✅ Postman collection regenerated (187 requests), the same in both repos, plus production/local environments.
- ✅ This documentation, in **both** projects, with scripts that regenerate it.
- ✅ **Five states** (D-021) on about 60 screens: delayed skeletons, honest errors with reference codes and Try again, bare empty states, offline banner. On staging (`dev`, `0ebcf87`); production after the `dev` → `production` merge (C-035).
- ✅ **Admin split** into production (`admin.`) and staging (`admin-staging.`); staging builds now really use the staging API (D-019, D-020).
- ✅ **Staging live** (API, DB copy, domain, TLS, CI). Earlier: staging designed (D-015–D-017): Supabase `zyratech-staging` resumed, bucket `zyratech-assets` created, staging app script, data-copy workflow, `dev` deploy job and frontend branch switch written.

## 2. Works, with a known issue (⚠️)

| Item | Project | Issue | Ref |
| --- | --- | --- | --- |
| Job "Hire" status | Frontend | Fixed in code; goes live after commit + deploy | C-001 |
| Payments CSV export | Backend | Fixed in code; goes live after commit + deploy | C-001 |
| Admin reading data | Backend | Any logged-in admin can read all payments, CVs and inquiries, whatever their department | Q-006 |
| Admin Analytics / regular-admin dashboard | Frontend | Part of the course figures come from sample data | C-024 |
| SES email events | Backend | Signatures not fully verified | C-015 |
| Login tokens | Frontend | Saved in localStorage; token pieces written to the console | C-013, C-014 |
| Staging environment | Both | **Live**: API, website and admin on staging (`staging-api`, `dev.`, `admin-staging.`), full data copy, own storage, email off, payments locked. Left: Paystack test keys, SmokeTest | C-025 |
| Team-email fallback | Backend | Falls back to a personal mailbox if a team email setting is empty | C-022 |

## 3. Broken or not built (❌)

| Item | Project | Problem | Ref |
| --- | --- | --- | --- |
| Impact admin + `/impact` page | Frontend (backend is ready) | Admin calls functions that don't exist and uses mock data; the public page reads CMS items instead of `GET /impact` | Q-001 |
| Quality Assurance page save | Frontend | Save request has no id, so it always fails | Q-002 |
| Reports, User journeys, Abandoned forms, Website analytics | Both | Screens show hard-coded fake data; no backend exists | Q-009 |

## 4. What needs to be done (in order)

| # | Task | Who | Ref |
| --- | --- | --- | --- |
| 1 | Commit and push both projects (frontend fixes + docs; backend route fix + Postman + docs) | DIDY | C-001 |
| 2 | After CI deploys: run `SmokeTest.md`; press **Test** on Paystack and SMTP settings | DIDY / team | Q-003 |
| 3 | Decide Impact, QA, admin read permissions, mock screens | DIDY (CTO) | Q-001, Q-002, Q-006, Q-009 |
| 4 | Build the fixes from step 3 | Dev | C-021 |
| 5 | Security clean-up: remove token logging, verify SNS signatures, company team emails | Dev | C-014, C-015, C-022 |
| 6 | Renew the GHCR pull token before it expires; Azure budget alert; deal with Supabase pausing | DIDY | C-005, C-003, C-004 |
| 7 | Paystack test keys in admin-staging, SmokeTest on staging, then merge `dev` → `production` | DIDY | C-025, C-031 |
| 8 | Production cut-over to `zyratechhub.com` (`FRONTEND_URL`, Paystack callbacks, smoke test on production) | DIDY / Dev | Q-005, C-002 |
| 9 | Code clean-up: dead services, backup files, stray files, old comments, permissions util, analytics sample data | Dev | C-006–C-012, C-016–C-020, C-023, C-024 |

The full lists, which are never deleted, are in `CARRY-FORWARD.md` (C-001…C-024) and `OPEN-QUESTIONS.md` (Q-001…Q-009).
