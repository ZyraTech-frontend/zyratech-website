# AGENTS.md — rules for every coding agent in this repository

**Repo:** `ZyraTech-frontend/zyratech-website` — React 19 + Vite app: the public website and the admin dashboard (hosted on AWS Amplify).
Same rules in both Zyra Tech Hub repos (frontend `ZyraTech-frontend/zyratech-website`, backend `ZyraTech-frontend/zyraSver`).
The docs in `docs/platform/` are the source of truth. Code and docs disagree → the docs win; docs unclear → stop and ask.

**Start every task by reading `docs/platform/STATUS.md` and `docs/platform/guides/workflow.md`.**

## 0. Talking to DIDY (CTO)
- Lead with the result; short bullets; plain words; say so when something is wrong.
- Never guess: ask before inventing a requirement, price, fee, legal text, email text or integration.
- Plans in 10 bullets or fewer; wait for an OK before building anything large.
- End every report with **Done · Need from you (max 3, each with a recommendation) · Next**, then **How to test**
  (folder, branch, exact commands, staging URL).

## 1. Production freeze — highest rule
Production branches are **frozen until DIDY says so** for that specific release: frontend `production`
(admin.zyratechhub.com) and `main` (zyratechhub.com); backend `main` (live API and database).
Never commit on, push to, merge into, rebase, reset, force-push or open a PR into them, and never change their
Amplify/Azure/GitHub settings, without a message from DIDY naming the branch and the release. Work goes to `dev`
(staging). Details: `docs/platform/guides/workflow.md` §1 and §7.

## 2. Non-negotiables
1. **Branches:** start from `dev`; one task = one branch `<type>/<area>-<short-description>` = one PR into `dev`.
   Merge, don't rebase. Never force-push `dev`, `main` or `production`.
2. **Commit messages:** the format in `workflow.md` §3 (`.gitmessage`): `type(area): subject` + Why, What changed,
   Refs, Tested, Deploys, Risk. Never "update", "fix", "wip", "final".
3. **After every push:** post the push note from `workflow.md` §4 in your report.
4. **Checks before every push** (§3 below); put the results in the commit body and PR.
5. **No secrets or real personal data** anywhere — code, tests, fixtures, logs, docs, commits, PRs, screenshots.
   Never commit `.env`, `.env.*`, `azure-migration/prod-settings.txt`, keys, logs, `dist/`. Sample people only
   ("Yaw Test, yaw.test@example.com").
6. **Never touch without being asked:** `.github/workflows/*`, `amplify.yml`, Prisma migrations and schema,
   payment and security code, `docs/platform/DECISIONS.md`, environment settings in Azure/Amplify/Supabase/Route 53.
7. **Unknown → `TODO(Q-###)`** and an `OPEN-QUESTIONS.md` row; isolate it and keep going around it.
8. **Docs move with code:** update the matching `docs/platform/` file in the same PR; add a `CARRY-FORWARD.md` row for
   anything left for later.
9. **Five states** on every screen that shows data: loading (delayed skeleton), empty, error (reference code +
   Try again), populated, offline — use `src/components/states/` (`docs/platform/guides/five-states.md`).
10. **API calls only through `src/services/*`** and the Axios client in `src/services/api.js`. The API address comes
    from the build (`__API_BASE_URL__`); never hard-code `api.zyratechhub.com` in a page or service.
11. **Admin hostnames:** `App.jsx` shows the admin portal for hosts starting `admin.` or `admin-`; don't change it
    without DIDY.

## 3. Commands
```
npm ci                    # install
npm run dev               # local dev server (admin: http://localhost:5173/admin)
npx eslint src --quiet    # must show 0 errors
npx vitest run            # tests (2 known failures in partnership/apply.test.jsx — C-037)
npm run build             # must succeed; then `git checkout -- public/sitemap.xml` if only dates changed
```

## 4. Where the truth lives
`docs/platform/`: `README` (index) · `01-overview` · `02-users-roles` · `03-screens` · `04-functional-requirements` ·
`05-data-contract` · `06-auth-access` · `07-architecture` · `08-dev-plan` · `09-handover-and-checks` · `BACKEND` ·
`FRONTEND` · `API-REFERENCE` · `DECISIONS` · `OPEN-QUESTIONS` · `CARRY-FORWARD` · `STATUS` · `PROGRESS` · `SmokeTest` ·
`guides/` (workflow, five states, staging, Postman, Azure operations, adding an endpoint).

## 5. Definition of done
Matches its screen/requirement; works on staging; checks green; the five states work; permissions hide or disable with a reason; no secrets; commit message in the required
format; docs and `STATUS.md` updated; push note posted; **nothing pushed to a production branch**.
