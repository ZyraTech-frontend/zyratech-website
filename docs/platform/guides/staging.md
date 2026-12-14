# Guide — Staging environment

Staging is a complete second copy of the platform for testing. It uses **free resources only** (D-015).

| Part | Production | Staging |
| --- | --- | --- |
| Website | `zyratechhub.com` (Amplify branch `main`) | `dev.zyratechhub.com` (Amplify branch `dev`) |
| Admin dashboard | `admin.zyratechhub.com` (Amplify branch `production`) | `admin-staging.zyratechhub.com` (Amplify branch `dev`) |
| API | `api.zyratechhub.com` → `zyratech-api-v2` | `staging-api.zyratechhub.com` → `zyratech-api-staging` |
| Azure plan | `zyratechPlan` (B1) | **the same plan**, so there's no extra cost |
| Database | Supabase `zyratech-hub` (us-east-2) | Supabase `zyratech-staging` (us-east-2), free plan's 2nd project |
| File storage | bucket `zyratech-assets` in `zyratech-hub` | bucket `zyratech-assets` in `zyratech-staging` (public, same settings) |
| Backend deploy | push to `main` | push to `dev` (job `deploy-staging`) |
| Status | live | **live since 2026-12-12** (API, website and admin) |
| Docker tag | `:<sha>`, `:latest` | `:staging-<sha>`, `:staging` |
| Data | real | **full copy of production** (D-016), refreshed on demand |

## Safety rules (built in)

Staging holds a copy of real data, so it is locked down:

1. **No real payments.** Staging has its own `ENCRYPTION_KEY`, so the copied live Paystack keys can't be decrypted there.
   In the staging admin, go to Settings → Payment, enter Paystack **test** keys, and choose test mode.
2. **Email on staging (C-046).** Three settings on `zyratech-api-staging` only (production sets none of them):
   - `EMAIL_TEST_NOTICE` — a sentence. Every staging email then starts with `[TEST]` in the subject and shows the
     sentence as a banner at the top. **Keep it set the whole time staging can send email.**
   - `EMAIL_SENDING_DISABLED=true` — staging sends no email at all (logged as `Email sending is switched off`). Set this
     when a testing round is over.
   - `EMAIL_RECIPIENT_ALLOWLIST` — optional; addresses or `@domains`; when set, only they get email.
   Staging holds a copy of live data, so while email is on, an admin action on a copied record (approve, reject,
   newsletter send) emails a real person; the test notice tells them it is a test. Team alerts go to the addresses on
   Settings → Email Addresses (C-022).
3. **Separate files.** Staging uploads go to staging's own bucket. Images copied from production still load, because
   their URLs point at production's public bucket. Deleting something in staging never deletes production files.
4. **Separate logins.** Staging has its own JWT secrets. Admins log in with the same passwords as production (the
   password hashes are copied), but a token from one environment doesn't work in the other.
5. **The copy only reads production.** `copy-prod-to-staging.yml` stops if the staging URL points at production.
6. **Real people's data.** Give staging access only to staff who could see the same data in production.

## Refresh staging with production data

GitHub → `ZyraTech-frontend/zyraSver` → Actions → **Copy production DB to staging** → Run workflow → type `COPY`.

What it does: `pg_dump` of production's `public` schema (read only) → empties staging's `public` schema → `pg_restore` →
compares row counts table by table. It uses secrets `DIRECT_URL` (production) and `STAGING_DIRECT_URL`. After a refresh,
check the Paystack test keys in the staging admin again, because the settings table was overwritten.

## Free-plan limits

- Supabase pauses a free project after about **1 week without database activity**. To wake it up: Supabase dashboard →
  `zyratech-staging` → **Resume project** (a few minutes). Until then the staging API returns database errors.
- The free plan allows **2 active projects** across the account (`zyratech-hub` + `zyratech-staging`), so a third
  project needs a paid plan.
- The 500 MB database limit applies per project; production uses about 38 MB. The 1 GB storage limit is shared by both
  projects.
- The staging API shares the B1 plan's 1 core and 1.75 GB of memory with production, so don't load-test staging.

## Setup status (2026-12-12)

| Step | Status |
| --- | --- |
| Supabase `zyratech-staging` resumed; public bucket `zyratech-assets` created; S3 access key made | ✅ |
| `03-setup-staging.sh`: app `zyratech-api-staging` on `zyratechPlan`, 48 settings (staging overrides), GitHub secrets `STAGING_*` | ✅ |
| Route 53: `CNAME staging-api` → `zyratech-api-staging.azurewebsites.net`; `TXT asuid.staging-api` | ✅ |
| Free managed certificate (expires 2027-06-12, auto-renews) bound with SNI; `https://staging-api.zyratechhub.com/health` → 200 | ✅ |
| Workflows on `main` (`2ff02c6`, `2b59f42`); production redeployed with the same code and healthy | ✅ |
| **Copy production DB to staging** run: every table's row count matches | ✅ |
| Backend `dev` brought up to date with `main` (merge, no force push; `61e2507`) → first staging deploy green, image `:staging-61e2507…` | ✅ |
| Frontend: admin split (Q-010 → D-019): new branch `production`, domain `admin-staging`, Amplify mapping changed | ✅ |
| Frontend: `dev` builds against the staging API (`__API_BASE_URL__` fix, D-020; `ed55fdc`). Checked in the browser: admin-staging → staging API, admin → live API | ✅ |
| Backend CORS allows each environment's admin (`ADMIN_FRONTEND_URL`; `0c6e934`) | ✅ |
| Paystack **test** keys entered in the staging admin | 🔲 DIDY |
| SmokeTest on staging (`dev.zyratechhub.com` + `admin-staging.zyratechhub.com`) | 🔲 DIDY |

## Website branches (AWS Amplify app `zyratech-website`, id `d2jwhihv9lu6kc`, us-east-2)

| Domain | Amplify branch | API it calls | Who uses it |
| --- | --- | --- | --- |
| `zyratechhub.com`, `www.zyratechhub.com` | `main` | production `api.zyratechhub.com` | public (until go-live, old build) |
| `admin.zyratechhub.com` | `production` | production `api.zyratechhub.com` | **staff, live data** |
| `dev.zyratechhub.com` | `dev` | staging `staging-api.zyratechhub.com` | testers |
| `admin-staging.zyratechhub.com` | `dev` | staging `staging-api.zyratechhub.com` | staff testing admin changes |

How a build picks its API: Amplify branch environment variable `VITE_API_BASE_URL` → `amplify.yml` writes it to `.env`
→ `vite.config.js` reads it and sets the build constant `__API_BASE_URL__` → `src/services/api.js` and
`activityLogService.js` use that constant (fallback: the live API). Branch variables: `production` and `main` →
`https://api.zyratechhub.com/api`; `dev` → `https://staging-api.zyratechhub.com/api`. The build log prints
`[vite.config] API = …` and `DIAG urls:`; check those lines if an environment ever talks to the wrong API.

`App.jsx` shows the admin portal when the host name starts with `admin.` or `admin-` (D-020), so the same build serves
`dev.` (public site) and `admin-staging.` (admin).

Previous domain mapping (before 2026-12-12 21:50) is backed up in AWS CloudShell us-east-2:
`~/amplify-domain-backup-20261212-2150.json`.

## Releasing admin changes to staff

1. Merge the feature into `dev` → Amplify builds `dev` → test on `admin-staging.zyratechhub.com` (staging data).
2. When it works: pull request (or merge) `dev` → `production` → Amplify builds `production` → live on
   `admin.zyratechhub.com`.
3. Backend changes the admin needs must reach the backend `main` (production API) **before** step 2.

## Rebuilding staging from scratch

1. Supabase: resume or create `zyratech-staging` (us-east-2), create the public bucket `zyratech-assets`, and create S3 access keys.
2. Azure Cloud Shell: `gh auth login -s workflow,read:packages`, then `export GHCR_PAT=$(gh auth token)` and
   `bash azure-migration/03-setup-staging.sh`. It asks only for the staging DB password and the S3 key ID/secret,
   and tests the DB connection before it creates anything.
3. Route 53: CNAME and TXT as above (the TXT value is printed by the script).
4. `bash azure-migration/04-bind-staging-domain.sh` (free certificate + SNI binding).
5. Actions → **Copy production DB to staging** (type `COPY`), then push to `dev`.

**Gotchas we hit:**
- The production `DIRECT_URL` secret ends with a line break; the copy workflow strips whitespace for this reason (C-028).
- `az webapp show` names the plan field `serverFarmId`, not `appServicePlanId`.
- Azure hides the registry password of the production app. Staging pulls images with the GitHub CLI token from the
  Cloud Shell sign-in (C-027).
- Amplify skipped a multi-line `amplify.yml` command that started with a `#` comment line. Keep each command on one line.
- In Amplify's build, Vite replaced `import.meta.env.VITE_API_BASE_URL` with the live URL even though the branch variable
  and `.env` both said staging (not reproducible locally). The `__API_BASE_URL__` build constant avoids this (D-020).
- In the browser Cloud Shell, Ctrl+C is taken as "copy". Use the terminal's own interrupt (or right-click → paste ^C).

## Day-to-day flow

- Backend: `feature branch → PR into dev → staging API deploys → test → PR dev → main → production API deploys`.
- Admin: `dev` (admin-staging) → `production` (admin.zyratechhub.com).
- Public website: `dev` (dev.zyratechhub.com) → `main` (zyratechhub.com) at go-live.
