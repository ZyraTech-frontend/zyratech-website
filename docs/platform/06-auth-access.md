# 06 — Auth, access and switches

## Login

1. `POST /api/auth/login` `{ email, password }` → tokens, or `{ requires2FA: true, tempToken }` when 2FA is on.
2. With 2FA: `POST /api/auth/2fa/verify` with the 6-digit TOTP code (speakeasy).
3. Response holds `token` (access JWT) and `refreshToken`. A `Session` row is stored (7 days).
4. Access token lifetime `JWT_ACCESS_EXPIRY` = **3600 s (1 h)**; refresh `JWT_REFRESH_EXPIRY` = **604800 s (7 days)**.
5. `POST /api/auth/refresh` swaps a refresh token for a new access token. `POST /api/auth/logout` ends the session.
6. Sessions: list `GET /auth/sessions`, end one `DELETE /auth/sessions/:id`, end all `DELETE /auth/sessions`.

**Frontend:** `src/services/api.js` adds `Authorization: Bearer <token>` from `localStorage`, retries once after refresh on
401, and sends the user to `/admin/login` if refresh fails. Tokens in `localStorage` can be read by any script on the page
(XSS risk) — moving to httpOnly cookies is **C-013**. `api.js` also logs token prefixes to the console — remove (**C-014**).

## Passwords and accounts

- New admins are created by a super admin (`POST /admin/users`) with status `pending_password`; they set a password through the
  reset link. `POST /auth/forgot-password` → email link valid **1 hour** → `POST /auth/reset-password`.
- `POST /auth/change-password` while logged in. bcrypt hashing (`BCRYPT_ROUNDS`).
- KYC: `POST /auth/submit-kyc` (status `not_submitted` → `pending` → `verified`/`rejected`).
- 2FA: `POST /auth/2fa/generate` (QR) → `/2fa/enable` (confirm code) → `/2fa/disable`.

## Permission check order (every admin request)

`authMiddleware` (valid JWT, active user, live session) → `superAdminOnly` *or* `checkPermission('<key>')` → handler.
Keys and departments: `02-users-roles.md`.

## Rate limits (`src/shared/middleware/rateLimiter.ts`)

| Limiter | Applies to | Limit |
| --- | --- | --- |
| `generalRateLimiter` | every request | 100 / minute / IP |
| `authRateLimiter` | login, 2FA verify, forgot password | 5 / minute / IP |
| `formSubmissionRateLimiter` | job and course application forms | 10 / hour / IP |

## CORS

Allowed origins (`src/index.ts`): `https://zyratechhub.com`, `https://www.zyratechhub.com`, `https://admin.zyratechhub.com`,
`https://dev.zyratechhub.com`, `FRONTEND_URL`, `http://localhost:3000`, `http://localhost:3001`. Requests with no origin
(Postman, curl) are allowed. A new frontend domain must be added here.

## Switches (settings)

| Switch | Where | Effect |
| --- | --- | --- |
| Maintenance mode | Admin → Settings (`Setting` table) | `checkMaintenanceMode` blocks public routes: training-courses, training/applications, payments, jobs, blog, gallery, content, projects, faq, testimonials, newsletter, partnerships, contact, messages, impact, project-requests. Admin routes keep working. |
| Paystack test/live | Admin → Settings → Payment | Which Paystack key pair is used. Keys stored encrypted; reads return masked keys. Test: `POST /admin/settings/payment/test` |
| SMTP / SES | Admin → Settings → Email → SMTP | Sender config; password stored encrypted. Test: `POST /admin/settings/email/smtp/test` |
| Public settings | `GET /api/settings/public` | Safe values for the website (e.g. contact details, maintenance flag) |

## Secrets

All secrets live in **Azure App Service → Configuration** (production) and local `.env` (never committed). The list of
names is in `.env.example`. `ENCRYPTION_KEY` must never change without re-entering the encrypted settings (D-007).
