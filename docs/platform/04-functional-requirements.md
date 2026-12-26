# 04 — Functional requirements (as built)

Each requirement describes what the **built** system does today, with the endpoint and screen that deliver it. Status:
✅ works · ⚠️ works with a known issue (see the linked C/Q) · ❌ broken. Access keys: `02-users-roles.md`. Full endpoint
list: `API-REFERENCE.md`. All emails are sent **by the API**, never by the browser (D-008).

## TRN — Training

| ID | Requirement | Endpoint(s) | Screens | Status |
| --- | --- | --- | --- | --- |
| FR-TRN-01 | Visitors browse published courses by level (basic, intermediate, advanced, matured, internship) | `GET /training-courses`, `GET /training-courses/:id` | Training, programme level pages, course detail | ✅ |
| FR-TRN-02 | Visitor applies for a course (form; email checked for MX record and disposable domains). **No email is sent at this step** (C-054); the application waits in admin as pending until paid | `POST /training/applications` (10/h/IP) | Course application, application success | ✅ |
| FR-TRN-03 | Visitor pays the course fee through Paystack; **after a successful payment**, once per payment (verify call or webhook, whichever is first), the applicant gets one "enrolled + receipt" email and the training inbox one paid-enrolment alert, both with the application and payment details; the course's enrolment count goes up only then (C-054) | FR-PAY-01/02 | Training payment, verify, success | ✅ |
| FR-TRN-04 | Admin creates, edits, publishes and deletes courses. **A published course has an application deadline** that has not passed; applications stay open through that day and the course closes the next day (Ghana time): it leaves the public site, takes no applications or payments, and the hourly job sets it to `archived`. **Price + optional discount** (1–90 %, optional end date): the public page shows the old price crossed out and the discounted price, and payments charge the discounted price. **Cohorts** are set per course; the application form offers only those (C-065, replaces the start/end dates of C-063) |
| FR-TRN-05 | Admin lists applications, checks whether the applicant paid (`canRefund` when paid), approves or rejects. When the applicant has paid, an admin who also has `transactions` can refund and reject in one step (refund first, C-103); otherwise the refund is done from Payments (FR-PAY-05) | `/admin/enrollments`, `…/:id/payment-status`, `PUT …/:id/status` (`enrollments`) | A: Course applications, application details | ✅ |

## PAY — Payments and refunds

| ID | Requirement | Endpoint(s) | Status |
| --- | --- | --- | --- |
| FR-PAY-01 | Start a Paystack payment (course fee or project deposit); amounts in GHS, sent to Paystack in pesewas. **The server works out the amount** (course price + 1.5 % + GHS 0.50; only active courses) and ignores any amount the browser sends; the payer is only sent back to our own sites; a confirmation whose amount or currency differs is marked failed, not completed (C-056) | `POST /payments/initialize` | ✅ |
| FR-PAY-02 | Verify a payment after redirect; Paystack webhook confirms server-to-server (HMAC-SHA512 signature checked) | `GET /payments/verify[/:reference]`, `POST /payments/webhook` | ✅ |
| FR-PAY-03 | Project deposit = 60 % of the amount the client chose within their budget category + fee 1.5 % + GHS 0.50; balance stored. A "Custom" budget has no amount: the team sends a quote and there is no online payment; only the deposit is payable online (C-056, C-066) | `POST /payments/initialize` | ✅ |
| FR-PAY-04 | Admin views transactions, a transaction, a receipt (PDF), revenue figures | `GET /admin/transactions…` | ✅ (any admin can read — Q-006) |
| FR-PAY-05 | Admin refunds a completed payment and waits for Paystack's answer; customer emailed on success, 422 with the reason and an alert to admins on failure | `POST /admin/transactions/:reference/refund` (`transactions`) | ✅ |
| FR-PAY-05a | Whoever has `transactions` (HR for now, D-029) sees payments, rejections and refunds still to send in the admin, decides refund or no refund with a reason (C-142), writes to the person from the payment page (C-143), and gets an email for each payment and rejection (C-140, C-141) | `GET /admin/transactions/alerts`; `GET /admin/transactions?status=refund_due` (`transactions`) | ✅ |
| FR-PAY-06 | Export transactions as CSV | `GET /admin/transactions/export/csv` | ⚠️ fixed in code 2026-12-12, needs deploy (D-010) |

## JOB — Jobs

| ID | Requirement | Endpoint(s) | Status |
| --- | --- | --- | --- |
| FR-JOB-01 | Visitors see active jobs and a job page | `GET /jobs`, `GET /jobs/:id` | ✅ |
| FR-JOB-02 | Visitor applies with CV; emails to applicant and `CAREERS_TEAM_EMAIL` | `POST /jobs/applications` (10/h/IP) | ✅ |
| FR-JOB-03 | Admin manages listings (draft/active/closed) | `/admin/jobs` (`jobs`) | ✅ |
| FR-JOB-05 | A job can have an application deadline: open through that day (Ghana time), then no applications, off the public list, and late visitors are sent back to the job page with the reason (C-106) | `POST /jobs/applications`, `/admin/jobs` | ⚠️ in review |
| FR-JOB-04 | Admin reviews applications and sets status `pending`/`approved`/`rejected` with review notes; UI "Hire" = `approved` | `PUT /admin/job-applications/:id/status` (`job_applications`) | ⚠️ frontend fixed 2026-12-12 (D-011), needs deploy |

## PRT — Partnerships

| FR-PRT-01 | Visitor submits a partnership application; team alerted | `POST /partnerships` | ✅ |
| --- | --- | --- | --- |
| FR-PRT-02 | Admin reviews applications, changes status, deletes | `/admin/partnerships` (`partnerships`) | ✅ |
| FR-PRT-03 | Public list/detail of partnerships | `GET /partnerships[/:id]` | ⚠️ check what is exposed — Q-007 |

## PRJ — Projects

| FR-PRJ-01 | Visitors see the project showcase and project pages | `GET /projects`, `GET /projects/:slug` | ✅ |
| --- | --- | --- | --- |
| FR-PRJ-02 | Visitor requests a project (package: student / business / enterprise), then pays the deposit | `POST /project-requests` → FR-PAY-03 | ✅ |
| FR-PRJ-03 | Admin manages showcase projects (with image upload) | `/admin/projects` (`projects`) | ✅ |
| FR-PRJ-04 | Admin manages project requests and their status | `/admin/project-requests` (`projects`) | ✅ |

## MSG — Contact and messages

| FR-MSG-01 | Visitor sends the contact form; team alerted (`CONTACT_TEAM_EMAIL`); a message with the subject Partnership alerts the partnerships address (C-132) | `POST /contact` | ✅ |
| --- | --- | --- | --- |
| FR-MSG-02 | Admin lists inquiries; status `new` → `read` → `replied`; replies by email from the dashboard | `/admin/contact-inquiries…`, `POST …/:id/reply` (`messages`) | ✅ |
| FR-MSG-03 | General messages inbox (read/unread, delete) | `POST /messages`, `/admin/messages` (`messages`) | ✅ |

## NWS — Newsletter

| FR-NWS-01 | Visitor subscribes (confirmation email) / unsubscribes | `POST /newsletter/subscribe`, `/unsubscribe` | ✅ |
| --- | --- | --- | --- |
| FR-NWS-02 | Admin lists subscribers, changes status, sends a campaign, views past campaigns | `/admin/newsletter…` (`content`) | ✅ |

## CMS and public content

| FR-CMS-01 | Website sections (hero slides, services, benefits, about quote/page, milestones, timeline, partnership stories, work-with-us) are CMS items per section, ordered | `GET /content/items/:section`; admin `/admin/content/items…` (`content`) | ✅ |
| --- | --- | --- | --- |
| FR-CMS-02 | Whole-page content blocks per section | `GET /content/pages/:section`; `PUT /admin/content/pages` | ✅ |
| FR-CMS-03 | Quality-assurance page editable from admin | should use FR-CMS-02 | ❌ save fails — Q-002 |
| FR-PUB-01 | Blog (articles by slug, image upload) | `/blog/articles`, `/admin/blog…` (`blog_articles`) | ✅ |
| FR-PUB-02 | Gallery (albums, media upload, reorder) | `/gallery/albums`, `/admin/gallery…` (`gallery`) | ✅ |
| FR-PUB-03 | FAQ (ordered) | `/faq`, `/admin/faq` (`content`) | ✅ |
| FR-PUB-04 | Testimonials (with photo) | `/testimonials`, `/admin/testimonials` (`content`) | ✅ |
| FR-PUB-05 | Impact metrics and stories shown on `/impact`, managed in admin | `GET /impact`, `/admin/impact/…` (`content`) | ❌ admin broken, public page reads CMS — Q-001 |

## EMAIL — Email

| FR-EMAIL-01 | Transactional emails go through AWS SES (sender addresses per purpose: newsletter, noreply, security, careers) | `email.service.ts` | ✅ |
| --- | --- | --- | --- |
| FR-EMAIL-02 | Admin manages sender addresses and templates (preview, toggle) | `/admin/email-addresses`, `/admin/email-templates` (`settings`) | ✅ |
| FR-EMAIL-03 | Delivery/bounce/open tracking (SES events via SNS, open pixel) | `POST /webhooks/ses`, `GET /public/email/:trackingId/open.png` | ⚠️ SNS signature not fully verified — C-015 |

## ADM — Admin, security, reporting

| FR-ADM-01 | Login with optional 2FA, sessions, password reset, profile and avatar | `/auth/*` | ✅ |
| --- | --- | --- | --- |
| FR-ADM-02 | Super admin creates admins, sets department and permission keys, activates/deactivates | `/admin/users…` (super admin) | ✅ |
| FR-ADM-03 | Settings: general, payment (Paystack test/live), SMTP, maintenance mode | `/admin/settings…` (`settings`) | ✅ |
| FR-ADM-04 | Activity log of admin actions, with detail view | `GET /admin/logs` (super admin) | ✅ |
| FR-ADM-05 | Dashboard figures | `GET /admin/analytics/dashboard` | ✅ |
| FR-ADM-06 | Reports, user journeys, abandoned forms, website analytics screens | none — the pages show **hard-coded mock data** | ❌ Q-009 |
| FR-ADM-07 | Pending actions page (items waiting for staff) | built from list endpoints | ✅ |
