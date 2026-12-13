# 08 — How we work: branches, CI/CD, deploy

## Repos and branches

| Repo | Default branch | Deploys to |
| --- | --- | --- |
| Backend `ZyraTech-frontend/zyraSver` | `main` (production), `dev` (staging) | `main` → `zyratech-api-v2`; `dev` → `zyratech-api-staging` (GitHub Actions) |
| Frontend `ZyraTech-website` | `production` (admin, live), `main` (public site, live), `dev` (staging site + admin) | AWS Amplify builds each connected branch on push |

**Production branches (frontend `production`, `main`; backend `main`) are frozen until DIDY says so (D-022).**
Work on a branch `<type>/<area>-<short-description>` from `dev` → pull request into `dev` → test on staging
(`dev.` / `admin-staging.` / `staging-api`). A release (`dev` → `production` / `main`) happens only on DIDY's written go.
Commit messages: `type(area): subject` + Why / What changed / Refs / Tested / Deploys / Risk, and a push note after every
push. Full rules: [guides/workflow.md](guides/workflow.md); agents: `AGENTS.md` / `CLAUDE.md` in the repo root.

## Backend pipeline (`.github/workflows/ci-cd.yml`)

Runs on push and pull request to `main` and `dev`, and by hand (`workflow_dispatch`). Node 24.

**Job `build`** (every run): `npm ci` → `npm audit --audit-level=high --omit=dev` (fails on high/critical) →
`npx prisma generate` → `npm run typecheck` → `npm run build`.

**Job `deploy-production`** (only on push to `main`, after `build`):
1. `npm ci`, resolve failed Prisma migrations, `npx prisma migrate deploy` (production database)
2. Log in to GHCR with `GITHUB_TOKEN`; build and push `ghcr.io/zyratech-frontend/zyratech-backend:<commit sha>` and `:latest`
3. `azure/webapps-deploy` with `AZURE_WEBAPP_NAME` + `AZURE_WEBAPP_PUBLISH_PROFILE`, image `:<commit sha>`

**Job `deploy-staging`** (only on push to `dev`): `prisma migrate deploy` on the staging database (`STAGING_DATABASE_URL`/`STAGING_DIRECT_URL`) → image `:staging-<sha>` → deploy to `STAGING_AZURE_WEBAPP_NAME`.

**Workflow `copy-prod-to-staging.yml`** (manual, type `COPY`): replaces staging data with a copy of production (`guides/staging.md`).

After the job, check `https://api.zyratechhub.com/health` (or `https://staging-api.zyratechhub.com/health`) and run `SmokeTest.md`. A pull request runs only `build`, so
migrations and deploys never run from a PR. A copy of the workflow lives in `azure-migration/ci-cd.yml`.

## Frontend pipeline

- GitHub Actions `.github/workflows/ci.yml`: on push/PR to `main`/`dev`: `npm ci`, lint, build (Node 20). Build only, no deploy.
  Note: the first lint step ends with `|| true`, the second fails on errors.
- AWS Amplify (`amplify.yml`): `npm ci` → writes `.env` from the branch variable `VITE_API_BASE_URL` (`main`/`production` → production API, `dev` → `staging-api`) → `npm run build` (sitemap + Vite; `vite.config.js` turns it into `__API_BASE_URL__` and logs it) → serves `dist/` with security and
  cache headers.

## Database changes

1. Edit `prisma/schema.prisma` → `npm run prisma:migrate:dev -- --name <change>` locally → commit the migration folder.
2. CI runs `prisma migrate deploy` on push to `main`. Never use `db push` against production.
3. Regenerate `05-data-contract.md` §4–§5 (`09` §4).

## Release checklist

- [ ] PR reviewed; `npm run typecheck` and `npm run build` pass (backend); `npm run lint` and `npm run build` pass (frontend)
- [ ] Routes changed? → regenerate API reference + Postman (`09` §4)
- [ ] Schema changed? → migration committed + data contract regenerated
- [ ] New env var? → added to `.env.example` and to **both** Azure apps (production and staging) **before** merging
- [ ] Tested on staging (`dev.zyratechhub.com` / `admin-staging.zyratechhub.com`) before merging `dev` → `main` or `production`
- [ ] After deploy → `SmokeTest.md`
- [ ] `STATUS.md` updated; new decisions in `DECISIONS.md`
