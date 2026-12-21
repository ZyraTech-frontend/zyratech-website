# Backend guide — `ServersideZyraTech` (repo `ZyraTech-frontend/zyraSver`)

The REST API used by the website and the admin dashboard. Node 24, Express 5, TypeScript, Prisma 5 on PostgreSQL (Supabase).
Live at `https://api.zyratechhub.com/api`; health check at `/health`.

## Folder layout

```
ServersideZyraTech/
├── src/
│   ├── index.ts                 # app start: helmet, CORS (`FRONTEND_URL` + `ADMIN_FRONTEND_URL` + fixed list), JSON (10 MB), rate limit, /health, /api, error handler, jobs
│   ├── routes/index.ts          # mounts every module under /api (maintenance check on public routes)
│   ├── modules/<area>/          # one folder per feature: routes.ts → controller.ts → service.ts (+ types, validators)
│   ├── shared/
│   │   ├── middleware/          # auth, permission, maintenance, rateLimiter, upload (multer), errorHandler
│   │   ├── services/            # email (SES), s3, encryption, refund, receipts (PDF + queue), email retry,
│   │   │                        # scheduler, data retention, analytics tracker, device tracking, file cleanup
│   │   ├── controllers/         # SES webhook, tracking pixel, refund
│   │   ├── routes/              # webhooks (/webhooks/ses), tracking (/public/email/...), refund (NOT mounted)
│   │   ├── email/               # brand layout, template catalogue, placeholders (C-049)
│   │   ├── utils/               # jwt, password, response envelope, validation, email validator, activity logger
│   │   └── config/database.ts   # Prisma client
│   └── templates/emails/        # payment-receipt.html
├── prisma/schema.prisma         # 35 models, 14 enums (see 05-data-contract.md); migrations/; seed.js
├── Dockerfile                   # 2 stages, Node 24, runs as user zyratech, port 8080
├── docker-compose.yml           # local stack
├── .github/workflows/ci-cd.yml  # build → audit → typecheck → migrate → GHCR → Azure (08-dev-plan.md)
├── azure-migration/             # Azure scripts: 01/02 production, 03/04 staging; workflow copies; prod-settings.txt is SECRET (git-ignored)
├── zyratech-postman-collection.json + zyratech-{production,local}.postman_environment.json
└── docs/platform/               # this documentation (copy of the frontend repo's docs/platform)
```

## Modules (`src/modules`)

| Module | Public routes | Admin routes (permission) | Notes |
| --- | --- | --- | --- |
| auth | login, 2FA verify, refresh, forgot/reset password | me, logout, change password, profile, avatar, KYC, 2FA setup, sessions | 5 tries/min on login |
| users | — | `/admin/users` (super admin) | create, edit, permissions, activate/deactivate |
| training-courses | list, detail | `/admin/training-courses` (`training_courses`) | publish toggle |
| training-applications | apply | `/admin/enrollments` (`enrollments`) | rejecting does **not** refund |
| payments | initialize, verify, webhook | `/admin/transactions` (`transactions`) | Paystack; receipts; refunds in background |
| jobs | list, detail, apply (CV) | `/admin/jobs` (`jobs`), `/admin/job-applications` (`job_applications`) | |
| partnerships | apply, list, detail | `/admin/partnerships` (`partnerships`) | public list: Q-007 |
| contact | contact form | `/admin/contact-inquiries` (`messages`) | reply by email |
| messages | send | `/admin/messages` (`messages`) | |
| newsletter | subscribe, unsubscribe | `/admin/newsletter` (`content`) | campaigns |
| blog, gallery, projects, faq, testimonials, impact, content | read | `/admin/...` (`blog_articles`, `gallery`, `projects`, `content`) | uploads go to Supabase Storage |
| project-requests | request | `/admin/project-requests` (`projects`) | deposit 60 % + fee |
| settings | public settings | `/admin/settings` (`settings`) | Paystack, SMTP (encrypted), maintenance |
| email-addresses, email-templates | — | `settings` | |
| analytics | — | `/admin/analytics/dashboard` | dashboard figures |
| logs | — | `/admin/logs` (super admin) | activity log + per-record history (`/admin/logs/record/:entity/:entityId`); every staff write is logged by `shared/middleware/activityTrail.ts` |

Every endpoint: `API-REFERENCE.md`.

## Request flow

`helmet → CORS → JSON parser → generalRateLimiter (100/min) → /api router → [checkMaintenanceMode] → authMiddleware →
checkPermission / superAdminOnly → controller → service (Prisma, email, S3, Paystack) → sendSuccess / sendError → errorHandler`

## Background jobs (started in `src/index.ts`)

| Job | What it does |
| --- | --- |
| `schedulerService` | Daily clean-up at 02:00 UTC (data retention, old files) |
| `emailRetryJob` | Every 5 minutes, retries emails that failed to send (status in `EmailTracking`) |
| Refund processing | Runs the Paystack refund after `POST /admin/transactions/:reference/refund`, then emails the customer or alerts admins |
| Receipt email queue | Generates and sends PDF receipts after payment |

These run inside the single App Service instance. Do not scale out to 2+ instances without moving them (they would run twice).

## Uploads (`shared/middleware/upload.ts`)

| Kind | Types | Max size |
| --- | --- | --- |
| CV (job applications) | PDF, DOC, DOCX | 10 MB |
| Images (blog, gallery, projects, testimonials, impact, avatar) | JPG, PNG, WebP | 10 MB |
| KYC documents | PDF, JPG, PNG | 5 MB |

## Settings

Names are in `.env.example` (database, Supabase storage, JWT, `ENCRYPTION_KEY`, SES senders, team emails, URLs). Production
values live only in Azure App Service → Environment variables. Paystack and SMTP secrets live in the database, encrypted
(D-007).

## Scripts

| Command | Use |
| --- | --- |
| `npm run dev` | local API with reload (nodemon + ts-node) |
| `npm run typecheck` / `npm run build` | check / compile to `dist/` |
| `npm start` | run the build |
| `npm run prisma:migrate:dev` | new migration (local only) |
| `npm run prisma:migrate:deploy` | apply migrations (CI does this) |
| `npm run db:seed` | create the first super admin from `SEED_ADMIN_*` |
| `npm run prisma:studio` | browse data |
| `npm test` / `npm run test:<name>` | service tests (receipt generator, analytics tracker, retry scheduler, data retention, scheduler) |

## Clean-up items in this repo

Leftover files: `payments/service.ts.backup`, `service.ts.tmp`, `permission.ts.backup`, `email.service.ts.backup`,
`.fancy-backup`, `encryption.service.ts.test`. The unmounted `refund.routes.ts` (C-009), old header comments (C-008), and 49
old docs deleted but not committed (C-012). Delete the backup files in the same clean-up (C-023).

## Email design (C-049)

Every new-style email is built by `src/shared/email/`: `layout.ts` (the locked brand layout: logo, brand blue, black
footer, Outlook-safe buttons, plain-text part), `brand.ts` (logo, colour, footer details; defaults match the website
footer, overrides in `Setting` rows with category `email_brand`), `catalog.ts` + `templates/*.ts` (27 emails grouped by area: each one's
default wording, placeholders and the parts kept in code), `values.ts` (money, dates, names), `placeholders.ts` (`{{name}}` filling; values are always escaped in HTML) and
`render.ts`. `EmailService.renderBranded(name, values)` returns `null` on any problem, and the caller then sends its old
plain-text version, so a design problem never stops an email. Test notice and off switch (C-046) still apply.
Checks: `npx ts-node --transpile-only src/shared/email/email.test.ts`.
