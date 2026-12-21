# 01 — Overview

## What it is

A public website plus an admin dashboard for **Zyra Tech Hub**, backed by one REST API.

- **Visitors** browse training programmes, apply and pay for courses, apply for jobs and partnerships, request software
  projects (and pay a deposit), read the blog, view the gallery, projects, FAQ, impact and testimonials, contact the team and
  subscribe to the newsletter. **Visitors have no accounts.**
- **Staff (admins)** manage all of that content and every application, payment, refund, message and newsletter from
  `/admin`. Access is by department permission (`02-users-roles.md`).

## Areas (each has FR-AREA-## in `04`)

| Area | Code | Public side | Admin side |
| --- | --- | --- | --- |
| Training | TRN | Programmes by level, course page, apply, pay | Courses, applications/enrollments, approve/reject (+refund) |
| Payments | PAY | Paystack checkout + verify (course, project deposit) | Transactions, refunds, CSV export, revenue stats |
| Jobs | JOB | Job list, job page, apply with CV | Listings, applications, status (approve = hire) |
| Partnerships | PRT | Partner page, apply | Applications, partnerships |
| Projects | PRJ | Showcase, request a project, pay deposit | Projects, project requests |
| Contact & messages | MSG | Contact form | Inquiries (new/read/replied), reply by email, messages |
| Newsletter | NWS | Subscribe / unsubscribe | Subscribers, campaigns, templates |
| Content | CMS | Hero, services, about, partnership, work-with-us, QA, impact pages | Content items/pages editors |
| Blog, gallery, FAQ, testimonials, impact | PUB | Read-only pages | CRUD + publish |
| Email | EMAIL | Transactional emails sent by the API | SMTP/SES settings, addresses, templates, tracking |
| Admin & security | ADM | — | Admin users, profile, 2FA, settings, maintenance, activity logs, reports, analytics |

## Out of scope

Learner accounts/portal, LMS/course delivery, PubFlow (separate product), mobile apps.

## Numbers (2026-12-12)

186 API endpoints · 35 database tables · 23 public screens · 81 admin screens · 4 departments + super admin.
