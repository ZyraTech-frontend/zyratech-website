# API reference — every endpoint, generated from the backend code

Generated on 2026-12-12 by `tools/gen_docs.py` from `src/routes/index.ts` and `src/modules/*/routes.ts`.
**186 endpoints** + `GET /health`. Base URL: `https://api.zyratechhub.com/api`. The Postman collection
`zyratech-postman-collection.json` (both repos) has the same list. **Regenerate both when routes change**
(`09-handover-and-checks.md` §4). Do not edit the tables by hand; the "Known route issues" section is kept.

**Access:** Public = no token · Any admin = valid JWT · Admin · `key` = JWT + that permission key (super admins always
pass, see `02-users-roles.md`) · Super admin = role `super_admin` only.

Response envelope for every endpoint: `05-data-contract.md` §1.

## Contents

- [Auth](#auth) (19)
- [Admin users (super admin)](#admin-users-super-admin) (8)
- [Training courses](#training-courses) (7)
- [Training applications & enrollments](#training-applications--enrollments) (5)
- [Payments & transactions](#payments--transactions) (9)
- [Jobs & job applications](#jobs--job-applications) (12)
- [Partnerships](#partnerships) (7)
- [Contact inquiries](#contact-inquiries) (6)
- [Messages](#messages) (5)
- [Newsletter](#newsletter) (6)
- [Blog](#blog) (8)
- [Gallery](#gallery) (14)
- [Projects](#projects) (8)
- [Project requests](#project-requests) (5)
- [FAQ](#faq) (8)
- [Testimonials](#testimonials) (7)
- [Impact](#impact) (13)
- [CMS content](#cms-content) (11)
- [Settings](#settings) (10)
- [Email addresses](#email-addresses) (6)
- [Email templates](#email-templates) (8)
- [Analytics](#analytics) (1)
- [Activity logs](#activity-logs) (1)
- [Webhooks & tracking](#webhooks--tracking) (2)

## Auth

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/auth/login` | Public | `login` |
| POST | `/auth/2fa/verify` | Public | `verify2FA` |
| POST | `/auth/refresh` | Public | `refresh` |
| POST | `/auth/forgot-password` | Public | `forgotPassword` |
| POST | `/auth/reset-password` | Public | `resetPassword` |
| GET | `/auth/me` | Any admin | `getCurrentUser` |
| POST | `/auth/logout` | Any admin | `logout` |
| POST | `/auth/change-password` | Any admin | `changePassword` |
| POST | `/auth/submit-kyc` | Any admin | `submitKyc` |
| GET | `/auth/check-permission/:permission` | Any admin | `checkPermission` |
| PUT | `/auth/profile` | Any admin | `updateProfile` |
| POST | `/auth/profile/avatar` | Any admin | `uploadAvatar` |
| PUT | `/auth/profile/notifications` | Any admin | `updateNotifications` |
| POST | `/auth/2fa/generate` | Any admin | `generate2FA` |
| POST | `/auth/2fa/enable` | Any admin | `enable2FA` |
| POST | `/auth/2fa/disable` | Any admin | `disable2FA` |
| GET | `/auth/sessions` | Any admin | `getSessions` |
| DELETE | `/auth/sessions` | Any admin | `revokeAllSessions` |
| DELETE | `/auth/sessions/:id` | Any admin | `revokeSession` |

## Admin users (super admin)

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/admin/users` | Super admin | `listUsers` |
| GET | `/admin/users/:userId` | Super admin | `getUser` |
| POST | `/admin/users` | Super admin | `createUser` |
| PUT | `/admin/users/:userId` | Super admin | `updateUser` |
| PUT | `/admin/users/:userId/permissions` | Super admin | `updatePermissions` |
| PUT | `/admin/users/:userId/activate` | Super admin | `activateUser` |
| PUT | `/admin/users/:userId/deactivate` | Super admin | `deactivateUser` |
| DELETE | `/admin/users/:userId` | Super admin | `deleteUser` |

## Training courses

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/admin/training-courses` | Any admin | `listCourses` |
| POST | `/admin/training-courses` | Admin · `training_courses` | `createCourse` |
| PUT | `/admin/training-courses/:id` | Admin · `training_courses` | `updateCourse` |
| PATCH | `/admin/training-courses/:id/publish` | Admin · `training_courses` | `publishCourse` |
| DELETE | `/admin/training-courses/:id` | Admin · `training_courses` | `deleteCourse` |
| GET | `/training-courses` | Public | `listPublicCourses` |
| GET | `/training-courses/:id` | Public | `getCourse` |

## Training applications & enrollments

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/training/applications` | Public | `submitApplication` |
| GET | `/admin/enrollments` | Any admin | `listApplications` |
| GET | `/admin/enrollments/:id` | Any admin | `getApplication` |
| GET | `/admin/enrollments/:id/payment-status` | Any admin | `getPaymentStatus` |
| PUT | `/admin/enrollments/:id/status` | Admin · `enrollments` | `updateStatus` |

## Payments & transactions

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/payments/initialize` | Public | `initializePayment` |
| GET | `/payments/verify` | Public | `verifyPayment` |
| GET | `/payments/verify/:reference` | Public | `verifyPayment` |
| POST | `/payments/webhook` | Public | `handleWebhook` |
| GET | `/admin/transactions` | Any admin | `listPayments` |
| GET | `/admin/transactions/export/csv` | Any admin | `exportTransactions` |
| POST | `/admin/transactions/:reference/refund` | Admin · `transactions` | `refundPayment` |
| GET | `/admin/transactions/:reference` | Any admin | `getTransactionByReference` |
| GET | `/admin/transactions/:reference/receipt` | Any admin | `downloadReceipt` |

## Jobs & job applications

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/jobs` | Public | `listPublicJobs` |
| GET | `/jobs/:id` | Public | `getJob` |
| POST | `/jobs/applications` | Public | `submitApplication` |
| GET | `/admin/jobs` | Any admin | `listAdminJobs` |
| GET | `/admin/jobs/:jobId/applications` | Any admin | `listJobApplications` |
| POST | `/admin/jobs` | Admin · `jobs` | `createJob` |
| PATCH | `/admin/jobs/:id` | Admin · `jobs` | `updateJob` |
| PUT | `/admin/jobs/:id` | Admin · `jobs` | `updateJob` |
| DELETE | `/admin/jobs/:id` | Admin · `jobs` | `deleteJob` |
| GET | `/admin/job-applications` | Any admin | `listApplications` |
| GET | `/admin/job-applications/:id` | Any admin | `getApplication` |
| PUT | `/admin/job-applications/:id/status` | Admin · `job_applications` | `updateApplicationStatus` |

## Partnerships

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/partnerships` | Public | `submitApplication` |
| GET | `/partnerships` | Public | `listPartnerships` |
| GET | `/partnerships/:id` | Public | `getPartnership` |
| GET | `/admin/partnerships` | Any admin | `listApplications` |
| GET | `/admin/partnerships/:id` | Any admin | `getApplication` |
| PATCH | `/admin/partnerships/:id/status` | Admin · `partnerships` | `updateStatus` |
| DELETE | `/admin/partnerships/:id` | Admin · `partnerships` | `deleteApplication` |

## Contact inquiries

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/contact` | Public | `submitInquiry` |
| GET | `/admin/contact-inquiries` | Any admin | `listInquiries` |
| GET | `/admin/contact-inquiries/:id` | Any admin | `getInquiry` |
| PATCH | `/admin/contact-inquiries/:id` | Admin · `messages` | `updateStatus` |
| DELETE | `/admin/contact-inquiries/:id` | Admin · `messages` | `deleteInquiry` |
| POST | `/admin/contact-inquiries/:id/reply` | Admin · `messages` | `sendReply` |

## Messages

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/messages` | Public | `submitMessage` |
| GET | `/admin/messages` | Any admin | `listMessages` |
| GET | `/admin/messages/:id` | Any admin | `getMessage` |
| PATCH | `/admin/messages/:id/read-status` | Admin · `messages` | `updateReadStatus` |
| DELETE | `/admin/messages/:id` | Admin · `messages` | `deleteMessage` |

## Newsletter

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/newsletter/subscribe` | Public | `subscribe` |
| POST | `/newsletter/unsubscribe` | Public | `unsubscribe` |
| GET | `/admin/newsletter` | Any admin | `listSubscribers` |
| PATCH | `/admin/newsletter/:id/status` | Admin · `content` | `updateStatus` |
| POST | `/admin/newsletter/send` | Admin · `content` | `sendNewsletter` |
| GET | `/admin/newsletter/campaigns` | Any admin | `listCampaigns` |

## Blog

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/blog/articles` | Public | `listPublicArticles` |
| GET | `/blog/articles/:slug` | Public | `getPublicArticle` |
| GET | `/admin/blog/articles` | Any admin | `listAdminArticles` |
| GET | `/admin/blog/articles/:id` | Any admin | `getAdminArticle` |
| POST | `/admin/blog/upload` | Admin · `blog_articles` | `handleFileUpload` |
| POST | `/admin/blog/articles` | Admin · `blog_articles` | `createArticle` |
| PUT | `/admin/blog/articles/:id` | Admin · `blog_articles` | `updateArticle` |
| DELETE | `/admin/blog/articles/:id` | Admin · `blog_articles` | `deleteArticle` |

## Gallery

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/gallery/albums` | Public | `listPublicAlbums` |
| GET | `/gallery/albums/:id` | Public | `getPublicAlbum` |
| GET | `/admin/gallery/albums` | Any admin | `listAdminAlbums` |
| GET | `/admin/gallery/albums/:id` | Any admin | `getAdminAlbum` |
| GET | `/admin/gallery/albums/:id/images` | Any admin | `listAlbumImages` |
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
| GET | `/admin/projects` | Any admin | `listAdminProjects` |
| GET | `/admin/projects/:id` | Any admin | `getAdminProject` |
| POST | `/admin/projects/upload` | Admin · `projects` | `handleFileUpload` |
| POST | `/admin/projects` | Admin · `projects` | `createProject` |
| PUT | `/admin/projects/:id` | Admin · `projects` | `updateProject` |
| DELETE | `/admin/projects/:id` | Admin · `projects` | `deleteProject` |

## Project requests

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/project-requests` | Public | `submitRequest` |
| GET | `/admin/project-requests` | Any admin | `listRequests` |
| GET | `/admin/project-requests/:id` | Any admin | `getRequest` |
| PATCH | `/admin/project-requests/:id/status` | Admin · `projects` | `updateStatus` |
| DELETE | `/admin/project-requests/:id` | Admin · `projects` | `deleteRequest` |

## FAQ

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/faq` | Public | `listPublicFAQs` |
| GET | `/faq/:id` | Public | `getPublicFAQ` |
| GET | `/admin/faq` | Any admin | `listAdminFAQs` |
| GET | `/admin/faq/:id` | Any admin | `getAdminFAQ` |
| POST | `/admin/faq` | Admin · `content` | `createFAQ` |
| PUT | `/admin/faq/reorder` | Admin · `content` | `reorderFAQs` |
| PUT | `/admin/faq/:id` | Admin · `content` | `updateFAQ` |
| DELETE | `/admin/faq/:id` | Admin · `content` | `deleteFAQ` |

## Testimonials

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/testimonials` | Public | `listPublicTestimonials` |
| GET | `/admin/testimonials` | Any admin | `listAdminTestimonials` |
| GET | `/admin/testimonials/:id` | Any admin | `getAdminTestimonial` |
| POST | `/admin/testimonials/upload` | Admin · `content` | `handleFileUpload` |
| POST | `/admin/testimonials` | Admin · `content` | `createTestimonial` |
| PUT | `/admin/testimonials/:id` | Admin · `content` | `updateTestimonial` |
| DELETE | `/admin/testimonials/:id` | Admin · `content` | `deleteTestimonial` |

## Impact

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/impact` | Public | `getPublicImpactData` |
| GET | `/admin/impact/metrics` | Any admin | `listAdminMetrics` |
| GET | `/admin/impact/metrics/:id` | Any admin | `getMetric` |
| GET | `/admin/impact/stories` | Any admin | `listAdminStories` |
| GET | `/admin/impact/stories/:id` | Any admin | `getStory` |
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
| GET | `/admin/content/items/section/:section` | Any admin | `listAdminItems` |
| GET | `/admin/content/items/:id` | Any admin | `getItem` |
| GET | `/admin/content/pages/:section` | Any admin | `getAdminPage` |
| POST | `/admin/content/items` | Admin · `content` | `createItem` |
| PUT | `/admin/content/items/reorder/:section` | Admin · `content` | `reorderItems` |
| PUT | `/admin/content/items/:id` | Admin · `content` | `updateItem` |
| DELETE | `/admin/content/items/:id` | Admin · `content` | `deleteItem` |
| PUT | `/admin/content/pages` | Admin · `content` | `upsertPage` |
| POST | `/admin/content/upload` | Admin · `content` | `uploadFile` |

## Settings

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/settings/public` | Public | `getPublicSettings` |
| GET | `/admin/settings` | Any admin | `listAdminSettings` |
| GET | `/admin/settings/payment` | Any admin | `getPaymentSettings` |
| PUT | `/admin/settings` | Admin · `settings` | `updateSetting` |
| POST | `/admin/settings/bulk` | Admin · `settings` | `bulkUpdateSettings` |
| PUT | `/admin/settings/payment` | Admin · `settings` | `updatePaymentSettings` |
| POST | `/admin/settings/payment/test` | Admin · `settings` | `testPaystackConnection` |
| GET | `/admin/settings/email/smtp` | Any admin | `getSMTPConfig` |
| PUT | `/admin/settings/email/smtp` | Admin · `settings` | `updateSMTPConfig` |
| POST | `/admin/settings/email/smtp/test` | Admin · `settings` | `testSMTPConnection` |

## Email addresses

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| POST | `/admin/email-addresses` | Admin · `settings` | `createEmailAddress` |
| GET | `/admin/email-addresses` | Any admin | `listEmailAddresses` |
| GET | `/admin/email-addresses/:type` | Any admin | `getEmailAddress` |
| PUT | `/admin/email-addresses/:type` | Admin · `settings` | `updateEmailAddress` |
| DELETE | `/admin/email-addresses/:type` | Admin · `settings` | `deleteEmailAddress` |
| PATCH | `/admin/email-addresses/:type/toggle` | Admin · `settings` | `toggleEmailAddress` |

## Email templates

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/admin/email-templates` | Any admin | `listEmailTemplates` |
| GET | `/admin/email-templates/:id` | Any admin | `getEmailTemplate` |
| GET | `/admin/email-templates/name/:name` | Any admin | `getEmailTemplateByName` |
| POST | `/admin/email-templates/:id/preview` | Any admin | `previewEmailTemplate` |
| POST | `/admin/email-templates` | Admin · `settings` | `createEmailTemplate` |
| PUT | `/admin/email-templates/:id` | Admin · `settings` | `updateEmailTemplate` |
| DELETE | `/admin/email-templates/:id` | Admin · `settings` | `deleteEmailTemplate` |
| PATCH | `/admin/email-templates/:id/toggle` | Admin · `settings` | `toggleEmailTemplate` |

## Analytics

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/admin/analytics/dashboard` | Any admin | `getDashboardStats` |

## Activity logs

| Method | Path | Access | Handler |
| --- | --- | --- | --- |
| GET | `/admin/logs` | Super admin | `listLogs` |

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
