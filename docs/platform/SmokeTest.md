# Smoke test — run after every deploy

Run it on **staging first** (`dev.zyratechhub.com` / `staging-api`), then on production after a release. On staging,
emails are switched off, so skip the "email received" checks there. Use a fictional test person (for example "Yaw Test", `yaw.test@example.com`). Paystack in **test** mode for payment checks
on staging. Tick each line; any ✗ blocks the release.

## API
- [ ] `GET https://api.zyratechhub.com/health` → 200
- [ ] Postman `01 Auth / POST /auth/login` with a test admin → 200, `accessToken` set
- [ ] `GET /auth/me` → the admin's profile
- [ ] `GET /training-courses` (no token) → list
- [ ] `GET /admin/transactions/export/csv` (admin with `transactions`) → CSV file (D-010)

## Website (staging `dev.zyratechhub.com`)
- [ ] W: Home loads; hero, services and testimonials show data; no red errors in the browser console
- [ ] Training → a course → Apply → success page
- [ ] Course payment in Paystack test mode → verify page → success; payment shows in Admin → Payments; applicant gets the confirmation and receipt, the training team gets an alert
- [ ] Jobs → a job → Apply with a PDF CV → success
- [ ] Contact form → success; the inquiry appears in Admin as `new`
- [ ] Newsletter subscribe → confirmation email
- [ ] Projects → Request a project → deposit page shows 60 % + fee
- [ ] Blog article, gallery album, FAQ and partnership apply all load

## Five states (spot-check one public and one admin list)
- [ ] DevTools → Network → Slow 3G: a grey skeleton shows (no spinner)
- [ ] DevTools → Network → Offline: the dark banner shows, loaded content stays, Save is greyed out
- [ ] Block the API host: plain-words error with a reference code and **Try again**

## Admin (`/admin`)
- [ ] Login (and 2FA if on); dashboard numbers load
- [ ] Course applications: open one → approve
- [ ] Job applications: set "Hire" → saved as approved (D-011)
- [ ] Contact inquiry: reply → status `replied`, email received
- [ ] Settings → Payment → **Test** passes; SMTP → **Test** passes (Q-003)
- [ ] An admin **without** `blog_articles` gets the friendly 403 message when saving an article
- [ ] Activity logs (super admin) show the actions above
- [ ] Maintenance mode on → public form blocked; off → works again

## Infra
- [ ] GitHub Actions run green; the App Service runs image `:<commit sha>`
- [ ] `https://api.zyratechhub.com` certificate valid (padlock)
