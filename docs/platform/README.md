# Zyra Tech Hub platform — documentation

**One set of docs for the whole platform, in both projects** (`ZyraTech-website/docs/platform` is the master copy;
`ServersideZyraTech/docs/platform` is the same files): the public website, the admin dashboard (both in the frontend repo) and the API
(backend repo). Organised like the Purple Innovator docs, adapted to a product that is **already built**: there are no Figma
designs, so screens are documented from the code (`03-screens.md`).

| | |
| --- | --- |
| Owner | Zyra Tech Hub — Software Engineering (CTO) |
| Last full review | 2026-12-12 |
| Frontend repo | `ZyraTech-website` (React 19 + Vite) — website + admin dashboard |
| Backend repo | `ZyraTech-frontend/zyraSver` (local folder `ServersideZyraTech`) — Express 5 + Prisma API |
| API | `https://api.zyratechhub.com/api` (Azure App Service) |
| Website | `https://dev.zyratechhub.com` (staging) · `https://zyratechhub.com` (production, after cut-over) |
| Admin | `https://admin.zyratechhub.com` (production, live data) · `https://admin-staging.zyratechhub.com` (staging) |
| Staging API | `https://staging-api.zyratechhub.com/api` (live — `guides/staging.md`) |

## Read in this order

| # | File | What it answers |
| --- | --- | --- |
| — | [PROGRESS.md](PROGRESS.md) | **What is done and working, what is broken, what needs doing** |
| — | [STATUS.md](STATUS.md) | One-screen status |
| — | [BACKEND.md](BACKEND.md) | Backend project guide: folders, modules, jobs, uploads, scripts |
| — | [FRONTEND.md](FRONTEND.md) | Frontend project guide: folders, services, store, build settings |
| 00 | [00-sources-and-context.md](00-sources-and-context.md) | What these docs were built from; which older docs are replaced |
| 01 | [01-overview.md](01-overview.md) | What the platform is and does |
| 02 | [02-users-roles.md](02-users-roles.md) | Who uses it; admin roles, departments, permission keys |
| 03 | [03-screens.md](03-screens.md) | Every screen (W## public, A## admin), file and services |
| 04 | [04-functional-requirements.md](04-functional-requirements.md) | What each area does, as built (FR-AREA-##) |
| 05 | [05-data-contract.md](05-data-contract.md) | Response envelope, money, statuses, every table and field |
| — | [API-REFERENCE.md](API-REFERENCE.md) | Every endpoint with its access rule (generated) |
| — | [FRONTEND-API-AUDIT.md](FRONTEND-API-AUDIT.md) | Frontend calls checked against the backend; what was fixed |
| 06 | [06-auth-access.md](06-auth-access.md) | Login, tokens, 2FA, permissions, settings, maintenance mode |
| 07 | [07-architecture.md](07-architecture.md) | Hosting, services, environments, config |
| 08 | [08-dev-plan.md](08-dev-plan.md) | How we work: branches, CI/CD, deploy, release |
| 09 | [09-handover-and-checks.md](09-handover-and-checks.md) | Run locally, regenerate docs/Postman, done-checks |
| — | [SmokeTest.md](SmokeTest.md) | Checks after every deploy |
| — | [DECISIONS.md](DECISIONS.md) | D-### — decisions made and why |
| — | [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md) | Q-### — what still needs an answer |
| — | [CARRY-FORWARD.md](CARRY-FORWARD.md) | C-### — known work to do later (rows never deleted) |
| — | [guides/](guides/) | Step-by-step guides: **workflow (branches, commit messages, production freeze)**, **staging**, **five states (UI)**, Postman, Azure ops, adding an endpoint |

## Writing rules (same as Purple Innovator)

1. **One home per fact.** A decision lives in `DECISIONS.md`; other files link to its ID.
2. **Fact, recommendation and assumption stay separate.** Unknowns are written `[TBD — Q-###]`, never guessed.
3. **IDs everywhere:** W##/A## screens, FR-AREA-## requirements, D-###, Q-###, C-###.
4. **The code wins.** If a doc and the code disagree, fix the doc (or log a C-### if the code is wrong).
5. **No secrets, no real people.** No keys, passwords, tokens or real learner/applicant data. Sample people are fictional.
6. **Generated files are regenerated, not hand-edited:** `API-REFERENCE.md`, §4–§5 of `05-data-contract.md`, `03-screens.md`
   tables, the Postman collection. See `09-handover-and-checks.md` §4.
