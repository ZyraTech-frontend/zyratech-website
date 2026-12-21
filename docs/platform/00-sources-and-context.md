# 00 — Sources and context

## What these docs were built from (2026-12-12)

| Source | Where | How it was used |
| --- | --- | --- |
| Backend code | `src/routes/index.ts`, `src/modules/*/routes.ts`, `src/shared/middleware/*`, `prisma/schema.prisma` | Generated the API reference (186 endpoints) and data contract (35 models, 14 enums); read middleware for auth/permissions |
| Frontend code | `src/App.jsx`, `src/services/*.js`, `src/store/*`, pages and components | Generated the screen list (23 public, 81 admin); audited 300 API calls in 33 files |
| Older backend docs (61 files) | Recovered from git history; 49 had been deleted locally (see C-012) | Read for departments/permissions, payments, refunds, SES email, newsletters, tracking, deployment. Some are out of date (for example, rejection no longer refunds automatically); the code was checked wherever they disagreed |
| Older frontend docs | `docs/*.md`, `README.md`, `INTEGRATION_AUDIT.md` | Read for admin onboarding, public user guide, CI/CD, content management, analytics |
| Purple Innovator handover | `ERA AXIS/PurpleInnovator-docs-2026-12-01/handover/` | Structure, ID scheme, writing rules, templates |
| Azure migration work | Done 2026-12-11/12 (see DECISIONS D-001…D-009) | Hosting, CI/CD, DNS and certificate facts in `07`/`08` |

## Older docs this set replaces

The older docs are kept for history but **are not maintained**. Where they disagree with this set, this set (and the code) wins.

| Older doc | Replaced by |
| --- | --- |
| `API_ARCHITECTURE.md`, `FRONTEND_INTEGRATION_GUIDE.md`, `BACKEND_RESPONSE_TO_FRONTEND_API_FORMAT.md`, per-feature `FRONTEND_*_GUIDE.md` | `API-REFERENCE.md`, `05-data-contract.md`, `04-functional-requirements.md` |
| `DEPARTMENT_PERMISSION_STRUCTURE.md`, `FRONTEND_TEAM_PERMISSION_UPDATE.md`, `USER_FRIENDLY_PERMISSION_ERRORS.md`, `FRONTEND_PERMISSION_PRECHECK_GUIDE.md` | `02-users-roles.md`, `06-auth-access.md` |
| `PAYMENT_SETTINGS_GUIDE.md`, `PROJECT_PAYMENT_*`, refund guides, `ADMIN_PAYMENTS_PAGE_GUIDE.md` | `04` (FR-PAY), `05` §2–§3 |
| `AWS_SES_*`, `EMAIL_MANAGEMENT_PHASE*`, `TRACKING_PIXEL_IMPLEMENTATION.md` | `04` (FR-EMAIL), `07-architecture.md` |
| `AZURE_DEPLOYMENT_GUIDE.md`, `PRODUCTION_ECS_RUNBOOK.md`, `FINAL_DEPLOYMENT_REPORT.md`, `CI-CD-Infrastructure-Documentation.md` | `07-architecture.md`, `08-dev-plan.md`, `guides/azure-operations.md` |
| `POSTMAN_*` | `guides/postman.md` |
| `ADMIN_ONBOARDING_GUIDE*.md`, `PUBLIC_USER_GUIDE.md` | Still useful as end-user guides; screen names now map to A##/W## in `03-screens.md` |
| `PUBFLOW_*`, `PubFlow-Customer-Dashboard-Specification.md` | **Not part of this platform** (separate PubFlow product) — out of scope |

## Context

- Zyra Tech Hub (Ghana) offers digital skills training, internships, jobs, software projects for clients, and IT services.
- The website markets these and takes applications and payments; staff run everything from the admin dashboard.
- The product is live on **staging** (`dev.zyratechhub.com`) for testing; production cut-over is pending (Q-004, C-002).

> **Note (2026-12-13):** the 49 loose legacy files directly under `docs/` listed in the mapping above were removed from `dev` in `chore/docs-remove-legacy-root-docs`. Their content now lives in `docs/platform/`. To read an old file, use git history (e.g. `git show a0542d0:docs/<NAME>.md` or `debc9f4`). `docs/GUIDES/`, `docs/postman/` and `docs/ADMIN_ONBOARDING/` were kept.
