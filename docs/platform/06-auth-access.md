# 06 — Auth, access and switches

## Login

1. `POST /api/auth/login` `{ email, password }` → tokens, or `{ requires2FA: true, tempToken }` when 2FA is on.
2. With 2FA: `POST /api/auth/2fa/verify` with the 6-digit TOTP code (speakeasy).
3. Response holds `token` (access JWT) and the user. The **refresh token is never in the body**: the API sets it in the
   httpOnly cookie `zt_refresh` (Secure, SameSite=Lax, path `/api/auth`, 7 days), which page scripts cannot read (D-025).
   A `Session` row is stored (7 days).
4. Access token lifetime `JWT_ACCESS_EXPIRY` — **3600 s (60 min)** — the code default and the Azure setting on
   staging and production (D-025; DIDY kept 60 min on 2026-12-14). Refresh `JWT_REFRESH_EXPIRY` = **604800 s (7 days)**.
5. **Location (C-120):** sign-in needs the `X-Client-Location` header (latitude, longitude, accuracy, age); without it 403
   `LOCATION_REQUIRED`. Never needed to sign out. Emergency switch: `LOCATION_REQUIRED=off` on the API.
6. **Wrong tries (C-123):** five in a row (password, 6-digit code or recovery code) deactivate an admin's account and email
   the super admins; a super admin reactivates it. Super admin accounts are never deactivated, only reported.
7. `POST /api/auth/refresh` reads the cookie, returns a new access token and **rotates** the refresh token (new cookie;
   the old one stops working). Cookie requests must come from an allowed origin (`shared/config/allowedOrigins.ts`),
   otherwise 403 `FORBIDDEN_ORIGIN`. For one release a `refreshToken` in the body is still accepted (old clients).
   `POST /api/auth/logout` clears the cookie and ends the session; it works with the access token (ends all the user's
   sessions) or with the cookie alone (ends that session).
8. Sessions: list `GET /auth/sessions`, end one `DELETE /auth/sessions/:id`, end all `DELETE /auth/sessions`.

**Frontend:** `src/services/api.js` keeps the access token **in memory only** and sends `Authorization: Bearer <token>`;
requests use `withCredentials` so the browser sends the cookie to `/api/auth`. On page load, and once after a 401, it
calls `/auth/refresh` to get a new access token; if that fails the user goes to `/admin/login`. Old tokens left in
`localStorage` are deleted on load. Local development: run the API locally; to point a local frontend at the staging
API, set `AUTH_COOKIE_SAMESITE=none` on that API (cross-site cookies need it).

## Passwords and accounts

- New admins are created by a super admin (`POST /admin/users`) with status `pending_password`; they set a password through the
  reset link. `POST /auth/forgot-password` → email link valid **1 hour** → `POST /auth/reset-password`.
- `POST /auth/change-password` while logged in. bcrypt hashing (`BCRYPT_ROUNDS`).
- KYC: `POST /auth/submit-kyc` with the front and back of a Ghana Card or driver's licence, or a passport photo page
  (status `not_submitted` → `pending` → `verified`/`rejected`). A super admin reviews it on
  Administrators → Review ID (`GET`/`PUT /admin/users/:userId/kyc`); nobody reviews their own ID; a rejection needs a
  reason, and a new upload sets the status back to `pending` and clears the old reason (Q-012, C-078).
- 2FA: `POST /auth/2fa/generate` (QR) → `/2fa/enable` (confirm code) → `/2fa/disable`.
- 2FA recovery (C-100): `POST /auth/2fa/recovery-codes` (needs an app code; makes 10, cancels the old) · `POST /auth/2fa/recover`
  `{ tempToken, recoveryCode, replaceDevice }` signs in without the phone · `PUT /admin/users/:userId/2fa/reset` `{ reason }` (super admin, not yourself).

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

## Temporary passwords (C-051)

A new admin gets a generated temporary password by email and must choose a new one at first sign-in. The login screen
shows the change form, and the API enforces it: while `mustChangePassword` is true, the access token carries the flag
and every authenticated request except `POST /auth/change-password`, `GET /auth/me` and `POST /auth/logout` gets
403 `PASSWORD_CHANGE_REQUIRED` (`src/shared/utils/passwordChangeGate.ts`). The flag is re-read from the database for
flagged tokens, so the same token works as soon as the password is changed. If the database cannot be reached the
request is refused (503), never allowed.
