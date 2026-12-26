# API reference — every endpoint, generated from the backend code

Generated on 2026-12-14 by `tools/gen_docs.py` from `src/routes/index.ts` and `src/modules/*/routes.ts`.
**194 endpoints** + `GET /health`. Base URL: `https://api.zyratechhub.com/api`. The Postman collection
`zyratech-postman-collection.json` (both repos) has the same list. **Regenerate both when routes change**
(`09-handover-and-checks.md` §4). Do not edit the tables by hand; the "Known route issues" section is kept.

**Access:** Public = no token · Any admin = valid JWT · Admin · `key` = JWT + that permission key (super admins always
pass, see `02-users-roles.md`) · Super admin = role `super_admin` only.

Response envelope for every endpoint: `05-data-contract.md` §1.

## Contents

- [Auth](#auth) (19)
- [Admin users (super admin)](#admin-users-super-admin) (8)
- [Training courses](#training-courses) (7)
- [Training applications & enrollments](#training-applications--enrollments) (8)
- [Payments & transactions](#payments--transactions) (13)
- [Jobs & job applications](#jobs--job-applications) (15)
- [Partnerships](#partnerships) (7)
- [Contact inquiries](#contact-inquiries) (6)
- [Messages](#messages) (5)
- [Newsletter](#newsletter) (8)
- [Blog](#blog) (8)
- [Gallery](#gallery) (14)
- [Projects](#projects) (8)
- [Project requests](#project-requests) (5)
- [FAQ](#faq) (8)
- [Testimonials](#testimonials) (7)
- [Impact](#impact) (13)
- [CMS content](#cms-content) (11)
- [Settings](#settings) (13)
- [Email addresses](#email-addresses) (6)
- [Email templates](#email-templates) (16)
- [Analytics](#analytics) (2)
- [Activity logs](#activity-logs) (2)
- [Webhooks & tracking](#webhooks--tracking) (2)

## Auth

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/auth/login` | Public | `login` |
| POST | `/auth/2fa/verify` | Public | `verify2FA` |
| POST | `/auth/2fa/recover` | Public | `recover2FA` |
| POST | `/auth/refresh` | Public | `refresh` |
| POST | `/auth/forgot-password` | Public | `forgotPassword` |
| POST | `/auth/reset-password` | Public | `resetPassword` |
| GET | `/auth/me` | Any admin | `getCurrentUser` |
| POST | `/auth/logout` | Public | `logout` |
| POST | `/auth/change-password` | Any admin | `changePassword` |
| POST | `/auth/submit-kyc` | Any admin | `submitKyc`: multipart `documentType` + `front` + `back` (back required for `national_id` and `drivers_license`; the old single `documents` field counts as the front) |
| GET | `/auth/check-permission/:permission` | Any admin | `checkPermission` |
| PUT | `/auth/profile` | Any admin · own phone number, required for admins (C-118) | `updateProfile` |
| POST | `/auth/profile/avatar` | Any admin | `uploadAvatar` |
| PUT | `/auth/profile/notifications` | Any admin | `updateNotifications` |
| POST | `/auth/2fa/generate` | Any admin | `generate2FA` |
| POST | `/auth/2fa/enable` | Any admin | `enable2FA` |
| POST | `/auth/2fa/recovery-codes` | Any admin | `createRecoveryCodes` |
| POST | `/auth/2fa/disable` | Any admin | `disable2FA` |
| GET | `/auth/sessions` | Any admin | `getSessions` |
| DELETE | `/auth/sessions` | Any admin | `revokeAllSessions` |
| DELETE | `/auth/sessions/:id` | Any admin | `revokeSession` |

## Admin users (super admin)

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/admin/users` | Super admin · includes `phone`, read only (C-118) | `listUsers` |
| GET | `/admin/users/:userId` | Super admin | `getUser` |
| POST | `/admin/users` | Super admin | `createUser` |
| PUT | `/admin/users/:userId` | Super admin · `email` changes the sign-in email and ends their sign-ins; 409 if used, 400 for a super admin (C-119) | `updateUser` |
| PUT | `/admin/users/:userId/permissions` | Super admin | `updatePermissions` |
| PUT | `/admin/users/:userId/activate` | Super admin | `activateUser` |
| PUT | `/admin/users/:userId/deactivate` | Super admin | `deactivateUser` |
| PUT | `/admin/users/:userId/2fa/reset` | Super admin | `resetTwoFactor` |
| GET | `/admin/users/:userId/kyc` | Super admin | `getKyc`: `document.front` / `document.back` links (expire after 15 min), `twoSided`, status, review note (Q-012) |
| PUT | `/admin/users/:userId/kyc` | Super admin, not on yourself | `reviewKyc`: body `{ decision: 'verified' \| 'rejected', reason }`; reason required to reject; 409 if no ID uploaded (Q-012) |
| DELETE | `/admin/users/:userId` | Super admin | `deleteUser` |

## Training courses

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/admin/training-courses` | Admin · `training_courses` | `listCourses` |
| POST | `/admin/training-courses` | Admin · `training_courses` · body may include `applicationDeadline` (YYYY-MM-DD), `discountPercent` (1–90), `discountEndsAt`, `cohorts` (C-065) | `createCourse` |
| PUT | `/admin/training-courses/:id` | Admin · `training_courses` | `updateCourse` |
| PATCH | `/admin/training-courses/:id/publish` | Admin · `training_courses` | `publishCourse` |
| DELETE | `/admin/training-courses/:id` | Admin · `training_courses` | `deleteCourse` |
| GET | `/training-courses` | Public | `listPublicCourses` |
| GET | `/training-courses/:id` | Public · `410 COURSE_EXPIRED` with name and date after the deadline (C-107) | `getCourse` |

## Training applications & enrollments

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/training/applications` | Public | `submitApplication` |
| GET | `/admin/enrollments` | Admin · `enrollments` · each item has `paymentStatus` (C-109) | `listApplications` |
| GET | `/admin/enrollments/:id` | Admin · `enrollments` | `getApplication` |
| GET | `/admin/enrollments/:id/payment-status` | Admin · `enrollments` | `getPaymentStatus` |
| PUT | `/admin/enrollments/:id/status` | Admin · `enrollments` | `updateStatus` |

## Payments & transactions

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/payments/initialize` | Public | `initializePayment` |
| GET | `/payments/verify` | Public | `verifyPayment` |
| GET | `/payments/verify/:reference` | Public | `verifyPayment` |
| POST | `/payments/webhook` | Public | `handleWebhook` |
| GET | `/admin/transactions` | Admin · `transactions` | `listPayments` |
| GET | `/admin/transactions/alerts` | Admin · `transactions` | `getAlerts` |
| GET | `/admin/transactions/export/csv` | Admin · `transactions` | `exportTransactions` |
| POST | `/admin/transactions/:reference/refund` | Admin · `transactions` | `refundPayment` |
| POST | `/admin/transactions/:reference/no-refund` | Admin · `transactions` | `declineRefund` |
| GET | `/admin/transactions/:reference/messages` | Admin · `transactions` | `listMessages` |
| POST | `/admin/transactions/:reference/message` | Admin · `transactions` | `sendMessage` |
| GET | `/admin/transactions/:reference` | Admin · `transactions` | `getTransactionByReference` |
| GET | `/admin/transactions/:reference/receipt` | Admin · `transactions` | `downloadReceipt` |

## Jobs & job applications

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/jobs` | Public | `listPublicJobs` |
| GET | `/jobs/:id` | Public | `getJob` |
| POST | `/jobs/applications` | Public | `submitApplication` |
| GET | `/admin/jobs` | Admin · `jobs` · `?status=open` = active and before the deadline (C-106) | `listAdminJobs` |
| GET | `/admin/jobs/:jobId/applications` | Admin · `job_applications` | `listJobApplications` |
| POST | `/admin/jobs` | Admin · `jobs` · body may include `applicationDeadline` (YYYY-MM-DD, C-106) | `createJob` |
| PATCH | `/admin/jobs/:id` | Admin · `jobs` | `updateJob` |
| PUT | `/admin/jobs/:id` | Admin · `jobs` | `updateJob` |
| DELETE | `/admin/jobs/:id` | Admin · `jobs` | `deleteJob` |
| GET | `/admin/job-applications` | Admin · `job_applications` | `listApplications` |
| GET | `/admin/job-applications/:id` | Admin · `job_applications` | `getApplication` |
| PUT | `/admin/job-applications/:id/status` | Admin · `job_applications` | `updateApplicationStatus` |

## Partnerships

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/partnerships` | Public | `submitApplication` |
| GET | `/partnerships` | Public | `listPartnerships` |
| GET | `/partnerships/:id` | Public | `getPartnership` |
| GET | `/admin/partnerships` | Admin · `partnerships` | `listApplications` |
| GET | `/admin/partnerships/:id` | Admin · `partnerships` | `getApplication` |
| PATCH | `/admin/partnerships/:id/status` | Admin · `partnerships` | `updateStatus` |
| DELETE | `/admin/partnerships/:id` | Admin · `partnerships` | `deleteApplication` |

## Contact inquiries

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/contact` | Public | `submitInquiry` |
| GET | `/admin/contact-inquiries` | Admin · `messages` | `listInquiries` |
| GET | `/admin/contact-inquiries/:id` | Admin · `messages` | `getInquiry` |
| PATCH | `/admin/contact-inquiries/:id` | Admin · `messages` | `updateStatus` |
| DELETE | `/admin/contact-inquiries/:id` | Admin · `messages` | `deleteInquiry` |
| POST | `/admin/contact-inquiries/:id/reply` | Admin · `messages` | `sendReply` |

## Messages

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/messages` | Public | `submitMessage` |
| GET | `/admin/messages` | Admin · `messages` | `listMessages` |
| GET | `/admin/messages/:id` | Admin · `messages` | `getMessage` |
| PATCH | `/admin/messages/:id/read-status` | Admin · `messages` | `updateReadStatus` |
| DELETE | `/admin/messages/:id` | Admin · `messages` | `deleteMessage` |

## Newsletter

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/newsletter/subscribe` | Public | `subscribe` |
| POST | `/newsletter/unsubscribe` | Public · needs `{ email, token }` from the signed link in our emails (C-050) | `unsubscribe` |
| GET | `/admin/newsletter` | Admin · `content` | `listSubscribers` |
| PATCH | `/admin/newsletter/:id/status` | Admin · `content` | `updateStatus` |
| GET | `/admin/newsletter/layout` | Admin · `content` | `getLayout` |
| POST | `/admin/newsletter/test` | Admin · `content` | `sendTest` |
| POST | `/admin/newsletter/send` | Admin · `content` | `sendNewsletter` |
| GET | `/admin/newsletter/campaigns` | Admin · `content` | `listCampaigns` |

## Blog

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/blog/articles` | Public | `listPublicArticles` |
| GET | `/blog/articles/:slug` | Public | `getPublicArticle` |
| GET | `/admin/blog/articles` | Admin · `blog_articles` | `listAdminArticles` |
| GET | `/admin/blog/articles/:id` | Admin · `blog_articles` | `getAdminArticle` |
| POST | `/admin/blog/upload` | Admin · `blog_articles` | `handleFileUpload` |
| POST | `/admin/blog/articles` | Admin · `blog_articles` | `createArticle` |
| PUT | `/admin/blog/articles/:id` | Admin · `blog_articles` | `updateArticle` |
| DELETE | `/admin/blog/articles/:id` | Admin · `blog_articles` | `deleteArticle` |

## Gallery

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/gallery/albums` | Public | `listPublicAlbums` |
| GET | `/gallery/albums/:id` | Public | `getPublicAlbum` |
| GET | `/admin/gallery/albums` | Admin · `gallery` | `listAdminAlbums` |
| GET | `/admin/gallery/albums/:id` | Admin · `gallery` | `getAdminAlbum` |
| GET | `/admin/gallery/albums/:id/images` | Admin · `gallery` | `listAlbumImages` |
| POST | `/admin/gallery/upload` | Admin · `gallery` | `handleFileUpload` |
| POST | `/admin/gallery/albums` | Admin · `gallery` | `createAlbum` |
| PUT | `/admin/gallery/albums/:id` | Admin · `gallery` | `updateAlbum` |
| DELETE | `/admin/gallery/albums/:id` | Admin · `gallery` | `deleteAlbum` |
| POST | `/admin/gallery/media` | Admin · `gallery` | `addMedia` |
| POST | `/admin/gallery/albums/:id/images` | Admin · `gallery` | `addMediaWithFile` |
| PUT | `/admin/gallery/albums/:id/media/reorder` | Admin · `gallery` | `reorderMedia` |
| PUT | `/admin/gallery/media/:mediaId` | Admin · `gallery` | `updateMedia` |
| DELETE | `/admin/gallery/media/:mediaId` | Admin · `gallery` | `deleteMedia` |

## Projects

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/projects` | Public | `listPublicProjects` |
| GET | `/projects/:slug` | Public | `getPublicProject` |
| GET | `/admin/projects` | Admin · `projects` | `listAdminProjects` |
| GET | `/admin/projects/:id` | Admin · `projects` | `getAdminProject` |
| POST | `/admin/projects/upload` | Admin · `projects` | `handleFileUpload` |
| POST | `/admin/projects` | Admin · `projects` | `createProject` |
| PUT | `/admin/projects/:id` | Admin · `projects` | `updateProject` |
| DELETE | `/admin/projects/:id` | Admin · `projects` | `deleteProject` |

## Project requests

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/project-requests` | Public | `submitRequest` |
| GET | `/admin/project-requests` | Admin · `projects` | `listRequests` |
| GET | `/admin/project-requests/:id` | Admin · `projects` | `getRequest` |
| PATCH | `/admin/project-requests/:id/status` | Admin · `projects` | `updateStatus` |
| DELETE | `/admin/project-requests/:id` | Admin · `projects` | `deleteRequest` |

## FAQ

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/faq` | Public | `listPublicFAQs` |
| GET | `/faq/:id` | Public | `getPublicFAQ` |
| GET | `/admin/faq` | Admin · `content` | `listAdminFAQs` |
| GET | `/admin/faq/:id` | Admin · `content` | `getAdminFAQ` |
| POST | `/admin/faq` | Admin · `content` | `createFAQ` |
| PUT | `/admin/faq/reorder` | Admin · `content` | `reorderFAQs` |
| PUT | `/admin/faq/:id` | Admin · `content` | `updateFAQ` |
| DELETE | `/admin/faq/:id` | Admin · `content` | `deleteFAQ` |

## Testimonials

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/testimonials` | Public | `listPublicTestimonials` |
| GET | `/admin/testimonials` | Admin · `content` | `listAdminTestimonials` |
| GET | `/admin/testimonials/:id` | Admin · `content` | `getAdminTestimonial` |
| POST | `/admin/testimonials/upload` | Admin · `content` | `handleFileUpload` |
| POST | `/admin/testimonials` | Admin · `content` | `createTestimonial` |
| PUT | `/admin/testimonials/:id` | Admin · `content` | `updateTestimonial` |
| DELETE | `/admin/testimonials/:id` | Admin · `content` | `deleteTestimonial` |

## Impact

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/impact` | Public | `getPublicImpactData` |
| GET | `/admin/impact/metrics` | Admin · `content` | `listAdminMetrics` |
| GET | `/admin/impact/metrics/:id` | Admin · `content` | `getMetric` |
| GET | `/admin/impact/stories` | Admin · `content` | `listAdminStories` |
| GET | `/admin/impact/stories/:id` | Admin · `content` | `getStory` |
| POST | `/admin/impact/upload` | Admin · `content` | `handleFileUpload` |
| POST | `/admin/impact/metrics` | Admin · `content` | `createMetric` |
| PUT | `/admin/impact/metrics/reorder` | Admin · `content` | `reorderMetrics` |
| PUT | `/admin/impact/metrics/:id` | Admin · `content` | `updateMetric` |
| DELETE | `/admin/impact/metrics/:id` | Admin · `content` | `deleteMetric` |
| POST | `/admin/impact/stories` | Admin · `content` | `createStory` |
| PUT | `/admin/impact/stories/:id` | Admin · `content` | `updateStory` |
| DELETE | `/admin/impact/stories/:id` | Admin · `content` | `deleteStory` |

## CMS content

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/content/items/:section` | Public | `getPublicItems` |
| GET | `/content/pages/:section` | Public | `getPublicPage` |
| GET | `/content/about` | Public · the About page (C-113) | `AboutController.getPublic` |
| GET | `/content/text` | Public · changed words per page (C-114) | `PageTextController.all` |
| GET | `/admin/content/items/section/:section` | Admin · `content` | `listAdminItems` |
| GET | `/admin/content/items/:id` | Admin · `content` | `getItem` |
| GET | `/admin/content/pages/:section` | Admin · `content` | `getAdminPage` |
| POST | `/admin/content/items` | Admin · `content` | `createItem` |
| PUT | `/admin/content/items/reorder/:section` | Admin · `content` | `reorderItems` |
| PUT | `/admin/content/items/:id` | Admin · `content` | `updateItem` |
| DELETE | `/admin/content/items/:id` | Admin · `content` | `deleteItem` |
| PUT | `/admin/content/pages` | Admin · `content` | `upsertPage` |
| GET | `/admin/content/about` | Admin · `content` · `{ about, original }` | `AboutController.get` |
| PUT | `/admin/content/about` | Admin · `content` · body `{ about }`; mistakes come back per field | `AboutController.save` |
| GET | `/admin/content/text` | Admin · `content`, `training_courses`, `projects` or `jobs` | `PageTextController.all` |
| PUT | `/admin/content/text/:page` | Admin · `training_courses` for `training` and `programs`, `projects` for `projects`, `jobs` for `jobs`, `content` for the rest (C-128, C-130) · body `{ page }`; mistakes come back per field | `PageTextController.save` |
| POST | `/admin/content/upload` | Admin · `content`, `training_courses`, `projects` or `jobs` | `uploadFile` |

## Settings

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/settings/public` | Public · includes `site` (C-111) | `getPublicSettings` |
| GET | `/admin/settings/site` | Super admin · `{ site, original }` | `SiteController.get` |
| PUT | `/admin/settings/site` | Super admin · body `{ site }`; mistakes come back per field | `SiteController.save` |
| POST | `/admin/settings/site/image` | Super admin · multipart `image` → `{ url }` | `SiteController.uploadImage` |
| GET | `/admin/settings` | Super admin (C-111) | `listAdminSettings` |
| GET | `/admin/settings/payment` | Super admin (C-138) | `getPaymentSettings` |
| PUT | `/admin/settings` | Super admin (C-111) | `updateSetting` |
| POST | `/admin/settings/bulk` | Super admin (C-111) | `bulkUpdateSettings` |
| PUT | `/admin/settings/payment` | Super admin (C-138) | `updatePaymentSettings` |
| POST | `/admin/settings/payment/test` | Super admin (C-138) | `testPaystackConnection` |
| GET | `/admin/settings/email/smtp` | Admin · `settings` | `getSMTPConfig` |
| PUT | `/admin/settings/email/smtp` | Admin · `settings` | `updateSMTPConfig` |
| POST | `/admin/settings/email/smtp/test` | Admin · `settings` | `testSMTPConnection` |

## Email addresses

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/admin/email-addresses` | Admin · `settings` | `createEmailAddress` |
| GET | `/admin/email-addresses` | Admin · `settings` | `listEmailAddresses` |
| GET | `/admin/email-addresses/:type` | Admin · `settings` | `getEmailAddress` |
| PUT | `/admin/email-addresses/:type` | Admin · `settings` | `updateEmailAddress` |
| DELETE | `/admin/email-addresses/:type` | Admin · `settings` | `deleteEmailAddress` |
| PATCH | `/admin/email-addresses/:type/toggle` | Admin · `settings` | `toggleEmailAddress` |

## Email templates

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/admin/email-templates/system` | Super admin | `SystemEmails.list` (emails the API sends, C-105) |
| GET | `/admin/email-templates/system/:name` | Super admin | `SystemEmails.get` |
| PUT | `/admin/email-templates/system/:name` | Super admin | `SystemEmails.save` (`{ content }`) |
| DELETE | `/admin/email-templates/system/:name` | Super admin | `SystemEmails.reset` (back to the original wording) |
| POST | `/admin/email-templates/system/:name/preview` | Super admin | `SystemEmails.preview` |
| POST | `/admin/email-templates/system/:name/test` | Super admin | `SystemEmails.test` (sent only to the signed-in super admin) |
| GET | `/admin/email-templates/brand` | Super admin | `SystemEmails.getBrand` |
| PUT | `/admin/email-templates/brand` | Super admin | `SystemEmails.saveBrand` (`{ brand }`) |
| GET | `/admin/email-templates` | Admin · `settings` | `listEmailTemplates` |
| GET | `/admin/email-templates/:id` | Admin · `settings` | `getEmailTemplate` |
| GET | `/admin/email-templates/name/:name` | Admin · `settings` | `getEmailTemplateByName` |
| POST | `/admin/email-templates/:id/preview` | Admin · `settings` | `previewEmailTemplate` |
| POST | `/admin/email-templates` | Admin · `settings` | `createEmailTemplate` |
| PUT | `/admin/email-templates/:id` | Admin · `settings` | `updateEmailTemplate` |
| DELETE | `/admin/email-templates/:id` | Admin · `settings` | `deleteEmailTemplate` |
| PATCH | `/admin/email-templates/:id/toggle` | Admin · `settings` | `toggleEmailTemplate` |

## Analytics

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/admin/analytics/dashboard` | Admin · `transactions` | `getDashboardStats` |
| GET | `/admin/analytics/overview` | Super admin | `getOverview` |
| GET | `/admin/analytics/website` | Super admin | `getWebsite` (GA4, read-only, `range` = 7d, 30d or 90d; returns `{ configured: false }` until the secret is set) |

## Activity logs

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/admin/logs` | Super admin · `page`, `limit` (max 100), `area` (auth, users, payments, content), `search`, `problems=true`, `from`, `to` (C-122) | `listLogs` |
| GET | `/admin/logs/summary` | Super admin · totals; `dayStart` (C-122) | `getSummary` |
| GET | `/admin/logs/:logId` | Super admin (C-122) | `getLog` |
| GET | `/admin/logs/record/:entity/:entityId` | Super admin | `getRecordHistory` |

## Webhooks & tracking

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/webhooks/ses` | Public | `res` |
| GET | `/public/email/:trackingId/open.png` | Public | `res` |

## Outside `/api`

| Method | Path | Access | Notes |
| --- | --- | --- | --- |
| GET | `/health` | Public | Liveness check; use after each deploy |

## Known route issues (see OPEN-QUESTIONS / CARRY-FORWARD)

- The header comment in `routes/index.ts` still lists old paths (`/contact/inquiries`, `/admin/activity-logs`, `/partnerships/applications`). The code is the truth; this table follows the code. **C-008**
- `src/shared/routes/refund.routes.ts` is not mounted anywhere — refunds go through `POST /admin/transactions/:reference/refund` and the enrollment rejection flow. **C-009**
- `GET /admin/transactions/export/csv` was registered after `/:reference` and could never run; fixed 2026-12-12 (route moved up). **D-010**
- `GET /partnerships` and `GET /partnerships/:id` are public and return partnership records; confirm nothing private is exposed. **Q-007**

> **403 `PASSWORD_CHANGE_REQUIRED` (C-051):** any authenticated endpoint except `POST /auth/change-password`, `GET /auth/me` and `POST /auth/logout` returns this while the signed-in admin still has a temporary password.
