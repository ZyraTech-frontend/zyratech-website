# 07 — Architecture

```
 Browser ──► AWS Amplify (+CloudFront)            React SPA: website + /admin
               production: admin.zyratechhub.com (branch production), zyratechhub.com (main)
               staging:    dev.zyratechhub.com, admin-staging.zyratechhub.com (branch dev)
                     │  HTTPS, Bearer JWT
                     ▼
 api.zyratechhub.com ──(Route 53 CNAME)──► Azure App Service  zyratech-api-v2
                                            Linux B1, Austria East, container on :8080
                                            image ghcr.io/zyratech-frontend/zyratech-backend
                     │
     ┌───────────────┼──────────────────┬──────────────────┬──────────────┐
     ▼               ▼                  ▼                  ▼              ▼
 Supabase Postgres  Supabase Storage   AWS SES (email)    Paystack       AWS SNS → POST /webhooks/ses
 (Prisma, us-east-2) (S3-compatible)   + open pixel       (payments,     (delivery/bounce events)
                                                           webhook)
```

## Components

| Part | Tech | Where | Notes |
| --- | --- | --- | --- |
| Frontend | React 19, Vite 7, Redux Toolkit, Tailwind 4, Axios, React Router 6 | AWS Amplify app `zyratech-website` (us-east-2): `main` → `zyratechhub.com`/`www`; `production` → `admin.`; `dev` → `dev.` and `admin-staging.` | Admin dashboard is the `/admin` routes of the same app. Served by host name (`admin.` / `admin-`), D-019 |
| API | Node 24, Express 5, TypeScript, Prisma 5 | Azure App Service `zyratech-api-v2`, resource group `zyratech-rg`, plan `zyratechPlan` (B1 Linux) | Docker image from GHCR; App Service health check on `GET /health`; HTTPS only |
| Database | PostgreSQL | Supabase (us-east-2) | `DATABASE_URL` (pooled) + `DIRECT_URL` (migrations). Free tier pauses when idle (C-004) |
| Files | S3-compatible storage | Supabase Storage (`AWS_S3_BUCKET`, `S3_ENDPOINT`) | Blog, gallery, project, testimonial, impact, avatar and application uploads |
| Email | AWS SES | `AWS_SES_REGION` | Verified domain `zyratechhub.com`; senders per purpose |
| Payments | Paystack | keys in DB, encrypted | Test/live switch in Admin → Settings |
| DNS | Route 53 hosted zone `zyratechhub.com` | AWS | `api` CNAME → `zyratech-api-v2.azurewebsites.net`; `asuid.api` TXT for Azure domain check |
| TLS (API) | App Service managed certificate | Azure | Free, auto-renewing; bound with SNI. Current one expires 2027-06-12 and renews itself |
| Container registry | GitHub Container Registry | `ghcr.io/zyratech-frontend/zyratech-backend` | App Service pulls with a GitHub token (read:packages) — C-005 |

## Environments

| Env | Website | API | Database | Notes |
| --- | --- | --- | --- | --- |
| Local | `http://localhost:5173` | `http://localhost:5000/api` | Supabase or local Postgres (`docker-compose.yml`) | `.env` from `.env.example` |
| Staging | `https://dev.zyratechhub.com`, admin `https://admin-staging.zyratechhub.com` (Amplify `dev`) | `https://staging-api.zyratechhub.com/api` → `zyratech-api-staging` (same B1 plan), **live** | Supabase `zyratech-staging` — full copy of production | Payments test-only, email off. See `guides/staging.md` (D-015, D-016) |
| Production | admin `https://admin.zyratechhub.com` (Amplify `production`); `https://zyratechhub.com` (Amplify `main`) | `https://api.zyratechhub.com/api` → `zyratech-api-v2` | Supabase `zyratech-hub` | cut-over of the website pending — C-002, Q-005 |

Staging and production are fully separate: different API app, database, file bucket, `ENCRYPTION_KEY` and JWT secrets
(Q-004 answered).

## Configuration

- API settings: Azure App Service → Configuration (47 settings). Names: `.env.example` in the backend. Never in git.
- Settings in the database (encrypted with `ENCRYPTION_KEY`): Paystack keys, SMTP password. Plain: maintenance mode, public settings.
- Frontend build vars: `VITE_API_BASE_URL`, `VITE_ENABLE_DYNAMIC_API`, `VITE_APP_NAME`, `VITE_APP_URL` (Amplify branch variables → `amplify.yml` → `.env`). The API reaches the code through the build constant `__API_BASE_URL__` set in `vite.config.js` (D-020).
- Backend CORS: `FRONTEND_URL` and `ADMIN_FRONTEND_URL` per API app (production: `admin.zyratechhub.com`; staging: `dev.` and `admin-staging.zyratechhub.com`).

## Cost

App Service B1 ≈ the main monthly cost (Azure for Students credit). The staging API shares this plan, so it adds no cost. Supabase (2 free projects), Amplify, Route 53 and SES are small or on the free tier.
Set a budget alert — C-003.
