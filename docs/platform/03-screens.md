# 03 — Screens (as built)

No Figma: the product is already built. This list is generated from the routes in `src/App.jsx` (frontend repo) on
2026-12-12 and checked by hand. **IDs:** `W##` = public website screen, `A##` = admin dashboard screen. Use the ID in tickets, PRs
and smoke tests. Add new screens at the end of each table; never renumber.

"Services" lists the `src/services/*.js` files the page (and its own section components) import. `api(direct)` means it calls
`src/services/api.js` itself. Old URLs (`/services/*`, `/donate`, `/labs`, `/enroll`, `/programs`) redirect and are not listed.

**Every screen below must show the five states** (loading, empty, error, populated, offline) — D-021,
`guides/five-states.md`, which also lists the screens not converted yet (C-036).

## Public website (W)

| ID | Route | Page component | File | Services | Notes |
| --- | --- | --- | --- | --- | --- |
| W01 | `/` | HomePage | `pages/public/home/index.jsx` | contentService, emailNotificationService, heroService, newsletterService, testimonialsService | Hero slides keep their chosen point in view (C-084) |
| W02 | `/faq` | FaqPage | `App.jsx` | OurServices, add, edit, education, manufacturing, open, projectShowcase, software |  |
| W03 | `/impact` | ImpactPage | `pages/public/impact/index.jsx` | contentService, emailNotificationService, newsletterService | Reads CMS `/content/items/impact`, not `GET /impact`. Q-001 |
| W04 | `/partner` | PartnershipPage | `pages/public/partnership/index.jsx` | emailNotificationService, newsletterService, partnersService |  |
| W05 | `/partner/apply` | PartnershipApplicationPage | `pages/public/partnership/apply.jsx` | emailNotificationService, partnersService |  |
| W06 | `/collaboration-models` | CollaborationModelsPage | `App.jsx` | OurServices, add, edit, education, manufacturing, open, projectShowcase, software |  |
| W07 | `/our-services` | OurServicesPage | `App.jsx` | OurServices, add, edit, education, manufacturing, open, projectShowcase, software |  |
| W08 | `/work-with-us` | WorkWithUsPage | `App.jsx` | OurServices, add, edit, education, manufacturing, open, projectShowcase, software |  |
| W09 | `/quality-assurance` | QualityAssurancePage | `pages/public/quality-assurance/QualityAssurance.jsx` | contentService, emailNotificationService, newsletterService | Reads QA content; see Q-002 |
| W10 | `/training/contact` | TrainingContactPage | `App.jsx` | OurServices, add, edit, education, manufacturing, open, projectShowcase, software |  |
| W11 | `/training/programs/basic` | BasicProgramsRoute | `App.jsx` | OurServices, add, edit, education, manufacturing, open, projectShowcase, software |  |
| W12 | `/training/programs/intermediate` | IntermediateProgramsRoute | `App.jsx` | OurServices, add, edit, education, manufacturing, open, projectShowcase, software |  |
| W13 | `/training/programs/advanced` | AdvancedProgramsRoute | `App.jsx` | OurServices, add, edit, education, manufacturing, open, projectShowcase, software |  |
| W14 | `/training/programs/matured` | MaturedProgramsRoute | `App.jsx` | OurServices, add, edit, education, manufacturing, open, projectShowcase, software |  |
| W15 | `/training/programs/internship` | InternshipProgramsRoute | `App.jsx` | OurServices, add, edit, education, manufacturing, open, projectShowcase, software |  |
| W16 | `/training/course/:courseId` | CourseDetailPage | `pages/public/training/CourseDetailPage.jsx` | emailNotificationService, newsletterService, trainingService |  |
| W17 | `/training/course/:courseId/apply` | CourseApplicationPage | `App.jsx` | OurServices, add, edit, education, manufacturing, open, projectShowcase, software |  |
| W18 | `/training/application-success` | ApplicationSuccessPage | `pages/public/training/ApplicationSuccessPage.jsx` | — (static or props) |  |
| W19 | `/training/payment/:courseId` | TrainingPaymentPage | `pages/public/training/PaymentPage.jsx` | emailNotificationService, newsletterService, paymentService, trainingService |  |
| W20 | `/training/payment/verify` | TrainingPaymentVerificationPage | `pages/public/training/PaymentVerificationPage.jsx` | paymentService |  |
| W21 | `/training/payment-success` | TrainingPaymentSuccessPage | `pages/public/training/PaymentSuccessPage.jsx` | emailNotificationService, newsletterService |  |
| W22 | `/payment/verify` | TrainingPaymentVerificationPage | `pages/public/training/PaymentVerificationPage.jsx` | paymentService |  |
| W23 | `/payment/verify/` | TrainingPaymentVerificationPage | `pages/public/training/PaymentVerificationPage.jsx` | paymentService |  |
| W24 | `/newsletter/unsubscribe` | NewsletterUnsubscribe | `pages/public/newsletter/Unsubscribe.jsx` | newsletterService | One-click unsubscribe from the signed link in newsletter emails; asks for a click so link scanners cannot unsubscribe (C-050) |

## Admin dashboard (A)

All A-screens except A01–A02 sit behind `ProtectedRoute` (needs a logged-in admin). What an admin can *do* on a
screen is decided by the backend permission key (see `02-users-roles.md`); the frontend only hides menu items.

| ID | Route | Page component | File | Services | Notes |
| --- | --- | --- | --- | --- | --- |
| A01 | `/admin/login` | LoginPage | `pages/admin/LoginPage.jsx` | authService, emailNotificationService |  |
| A02 | `/admin/reset-password` | ResetPasswordPage | `pages/admin/ResetPasswordPage.jsx` | authService |  |
| A03 | `/admin/dashboard` | AdminPage | `pages/admin/DashboardPage.jsx` | dashboardService (one overview for every admin; parts follow permissions, C-067) |  |
| A04 | `/admin/profile` | AdminProfilePage | `pages/admin/profile/AdminProfilePage.jsx` | activityLogService, authService | Redesigned C-082: details, password, real signed-in devices |
| A05 | `/admin/users` | UsersPage | `pages/admin/users/UsersPage.jsx` | — (Redux slices / children) | Super admin only. Redesigned C-073; Review ID dialog (Q-012, C-078); `?kyc=pending` opens the list filtered |
| A06 | `/admin/users/new` | AdministratorFormPage | `pages/admin/users/AdministratorFormPage.jsx` | — (Redux slices / children) | Super admin only |
| A07 | `/admin/users/edit/:id` | AdministratorFormPage | `pages/admin/users/AdministratorFormPage.jsx` | — (Redux slices / children) | Super admin only |
| A08 | `/admin/analytics` | AnalyticsPage | `pages/admin/AnalyticsPage.jsx` | jobsService |  |
| A09 | `/admin/tracking/user-journeys` | UserJourneysPage | `pages/admin/tracking/UserJourneysPage.jsx` | `utils/sampleInsights.js` | **Sample data only** (no API) — Q-009, C-087 redesign, banner says so |
| A10 | `/admin/tracking/abandoned-forms` | AbandonedFormsPage | `pages/admin/tracking/AbandonedFormsPage.jsx` | `utils/sampleInsights.js` | **Sample data only** (no API) — Q-009, C-087 redesign, banner says so |
| A11 | `/admin/tracking/website-analytics` | WebsiteAnalyticsPage | `pages/admin/tracking/WebsiteAnalyticsPage.jsx` | `utils/sampleInsights.js` | **Sample data only** (no API) — Q-009, C-087 redesign, banner says so |
| A12 | `/admin/settings` | SettingsPage | `pages/admin/settings/SettingsPage.jsx` | settingsService, api | Website details and top menu with live preview (C-111, C-112). Paystack keys stored encrypted (D-007) |
| A13 | `/admin/settings/email/smtp` | SmtpConfigPage | `pages/admin/settings/email/SmtpConfigPage.jsx` | emailService | Values stored encrypted (D-007) |
| A14 | `/admin/settings/email/addresses` | EmailAddressesPage | `pages/admin/settings/email/EmailAddressesPage.jsx` | emailService |  |
| A15 | `/admin/settings/email/templates` | EmailTemplatesPage | `pages/admin/settings/email/EmailTemplatesPage.jsx` | emailWordingService |  |
| A15b | `/admin/settings/email/templates/:name` | EmailEditorPage | `pages/admin/settings/email/EmailEditorPage.jsx` | emailWordingService |  |
| A16 | `/admin/content/hero` | HeroSlidesManagementPage | `pages/admin/content/HeroSlidesManagementPage.jsx` | heroService |  |
| A17 | `/admin/content/hero/add` | HeroSlideFormPage | `pages/admin/content/HeroSlideFormPage.jsx` | contentService, heroService | "Keep in view" picker (C-084) |
| A18 | `/admin/content/hero/edit/:id` | HeroSlideFormPage | `pages/admin/content/HeroSlideFormPage.jsx` | contentService, heroService | "Keep in view" picker (C-084) |
| A19 | `/admin/content/services` | ServicesManagementPage | `pages/admin/content/ServicesManagementPage.jsx` | add, contentService, edit |  |
| A20 | `/admin/content/services/add` | ServiceFormPage | `pages/admin/content/ServiceFormPage.jsx` | contentService |  |
| A21 | `/admin/content/services/edit/:id` | ServiceFormPage | `pages/admin/content/ServiceFormPage.jsx` | contentService |  |
| A22 | `/admin/content/benefits` | BenefitsManagementPage | `pages/admin/content/BenefitsManagementPage.jsx` | contentService |  |
| A23 | `/admin/content/benefits/add` | BenefitFormPage | `pages/admin/content/BenefitFormPage.jsx` | contentService |  |
| A24 | `/admin/content/benefits/edit/:id` | BenefitFormPage | `pages/admin/content/BenefitFormPage.jsx` | contentService |  |
| A25 | `/admin/content/about` | AboutQuoteManagementPage | `pages/admin/content/AboutQuoteManagementPage.jsx` | contentService | The home page's about section |
| A26 | `/admin/content/about-page` | AboutEditorPage | `pages/admin/content/AboutEditorPage.jsx` | contentService | All seven sections with live preview (C-113) |
| A27 | `/admin/content/page-text` | PageTextPage | `pages/admin/content/PageTextPage.jsx` | contentService | Words, pictures and links of the other public pages (C-114); `/admin/training/page-text` is the same screen for the Training and Programs pages, `training_courses` (C-128); `/admin/projects/page-text` (`projects`) and `/admin/jobs/page-text` (`jobs`) hold those pages (C-130) |
| A31 | `/admin/content/partnership` | PartnershipContentManagementPage | `pages/admin/content/PartnershipContentManagementPage.jsx` | contentService |  |
| A32 | `/admin/content/partnership/story/add` | PartnershipStoryFormPage | `pages/admin/content/PartnershipStoryFormPage.jsx` | contentService |  |
| A33 | `/admin/content/partnership/story/edit/:id` | PartnershipStoryFormPage | `pages/admin/content/PartnershipStoryFormPage.jsx` | contentService |  |
| A34 | `/admin/content/work-with-us` | WorkWithUsManagementPage | `pages/admin/content/WorkWithUsManagementPage.jsx` | api, contentService |  |
| A35 | `/admin/content/quality-assurance` | QAManagementPage | `pages/admin/content/QAManagementPage.jsx` | contentService | **Save fails** — `updateQA` sends PUT `/admin/content/items` with no id. Q-002 |
| A36 | `/admin/training` | TrainingCoursesPage | `pages/admin/training/TrainingCoursesPage.jsx` | Redux slices, trainingApplicationService | C-085: stats, status tabs, cover cards with applications to review |
| A37 | `/admin/training/new` | CourseFormPage | `pages/admin/training/CourseFormPage.jsx` | api, trainingService |  |
| A38 | `/admin/training/edit/:id` | CourseFormPage | `pages/admin/training/CourseFormPage.jsx` | api, trainingService |  |
| A39 | `/admin/training/view/:id` | CourseDetailsPage | `pages/admin/training/CourseDetailsPage.jsx` | trainingService |  |
| A40 | `/admin/course-applications` | CourseApplicationsPage | `pages/admin/training/CourseApplicationsPage.jsx` | api, trainingApplicationService | C-085: stats for all applications, filters, Approve / Reject from the row menu |
| A41 | `/admin/training/applications/:id` | ApplicationDetailsPage | `pages/admin/training/ApplicationDetailsPage.jsx` | api, trainingApplicationService |  |
| A42 | `/admin/jobs` | JobsManagementPage | `pages/admin/jobs/JobsManagementPage.jsx` | jobsService | Redesigned C-077 |
| A43 | `/admin/jobs/new` | JobFormPage | `pages/admin/jobs/JobFormPage.jsx` | jobsService |  |
| A44 | `/admin/jobs/edit/:id` | JobFormPage | `pages/admin/jobs/JobFormPage.jsx` | jobsService |  |
| A45 | `/admin/jobs/:id` | JobDetailsPage | `pages/admin/jobs/JobDetailsPage.jsx` | jobsService | Redesigned C-077 |
| A46 | `/admin/jobs/applications/:id` | JobApplicationDetailsPage | `pages/admin/jobs/JobApplicationDetailsPage.jsx` | jobsService | "Hire" saved as `approved` (fixed 2026-12-12, D-011); redesigned C-077 |
| A47 | `/admin/blog` | BlogManagementPage | `pages/admin/blog/BlogManagementPage.jsx` | blogService | Redesigned C-079 |
| A48 | `/admin/blog/new` | BlogFormPage | `pages/admin/blog/BlogFormPage.jsx` | blogService |  |
| A49 | `/admin/blog/edit/:id` | BlogFormPage | `pages/admin/blog/BlogFormPage.jsx` | blogService |  |
| A50 | `/admin/blog/:id` | BlogDetailsPage | `pages/admin/blog/BlogDetailsPage.jsx` | blogService | Redesigned C-079 |
| A51 | `/admin/gallery` | GalleryManagementPage | `pages/admin/gallery/GalleryManagementPage.jsx` | galleryService |  |
| A52 | `/admin/gallery/new` | AlbumFormPage | `pages/admin/gallery/AlbumFormPage.jsx` | galleryService |  |
| A53 | `/admin/gallery/:id` (also `/edit/:id`) | AlbumFormPage | `pages/admin/gallery/AlbumFormPage.jsx` | galleryService | C-144: photos and details of one album |
| A54 | `/admin/projects` | ProjectsManagementPage | `pages/admin/projects/ProjectsManagementPage.jsx` | projectsService | Redesigned C-072: real statuses (published/draft/archived) |
| A55 | `/admin/projects/new` | ProjectFormPage | `pages/admin/projects/ProjectFormPage.jsx` | api, projectsService |  |
| A56 | `/admin/projects/edit/:id` | ProjectFormPage | `pages/admin/projects/ProjectFormPage.jsx` | api, projectsService |  |
| A57 | `/admin/projects/:id` | ProjectDetailsPage | `pages/admin/projects/ProjectDetailsPage.jsx` | projectsService |  |
| A58 | `/admin/project-requests` | ProjectRequestsManagementPage | `pages/admin/projects/ProjectRequestsManagementPage.jsx` | projectRequestService | Redesigned C-072 |
| A59 | `/admin/project-requests/:id` | ProjectRequestDetailsPage | `pages/admin/projects/ProjectRequestDetailsPage.jsx` | paymentService, projectRequestService | Redesigned C-072; deposit matched by email + title until the API sends the request id |
| A60 | `/admin/faq` | FaqManagementPage | `pages/admin/faq/FaqManagementPage.jsx` | faqService |  |
| A61 | `/admin/faq/new` | FaqFormPage | `pages/admin/faq/FaqFormPage.jsx` | faqService |  |
| A62 | `/admin/faq/edit/:id` | FaqFormPage | `pages/admin/faq/FaqFormPage.jsx` | faqService |  |
| A63 | `/admin/testimonials` | TestimonialsManagementPage | `pages/admin/testimonials/TestimonialsManagementPage.jsx` | testimonialsService |  |
| A64 | `/admin/testimonials/new` | TestimonialsFormPage | `pages/admin/testimonials/TestimonialsFormPage.jsx` | testimonialsService |  |
| A65 | `/admin/testimonials/edit/:id` | TestimonialsFormPage | `pages/admin/testimonials/TestimonialsFormPage.jsx` | testimonialsService |  |
| A66 | `/admin/payments` | PaymentsManagementPage | `pages/admin/payments/PaymentsManagementPage.jsx` | paymentService |  |
| A67 | `/admin/payments/:reference` | PaymentDetailsPage | `pages/admin/payments/PaymentDetailsPage.jsx` | paymentService |  |
| A68 | `/admin/impact` | ImpactManagementPage | `pages/admin/impact/ImpactManagementPage.jsx` | contentService | **Broken** — calls `contentService.getImpactMetrics/Stories` (do not exist). Q-001 |
| A69 | `/admin/impact/metrics/new` | ImpactMetricFormPage | `pages/admin/impact/ImpactMetricFormPage.jsx` | impactService | Uses `impactService` mock data (API calls commented out). Q-001 |
| A70 | `/admin/impact/metrics/:id` | ImpactMetricFormPage | `pages/admin/impact/ImpactMetricFormPage.jsx` | impactService | Same as above. Q-001 |
| A71 | `/admin/impact/stories/new` | ImpactStoryFormPage | `pages/admin/impact/ImpactStoryFormPage.jsx` | impactService | Uses `impactService` mock data. Q-001 |
| A72 | `/admin/impact/stories/:id` | ImpactStoryFormPage | `pages/admin/impact/ImpactStoryFormPage.jsx` | impactService | Same as above. Q-001 |
| A73 | `/admin/partnerships` | PartnershipsManagementPage | `pages/admin/partnerships/PartnershipsManagementPage.jsx` | partnersService | Redesigned C-073; Approve only while not approved (approving adds a public partner) |
| A73a | `/admin/partnerships/:id` | PartnershipDetailsPage | `pages/admin/partnerships/PartnershipDetailsPage.jsx` | partnersService | C-145 |
| A74 | `/admin/contact-inquiries` | ContactInquiriesPage | `pages/admin/contact-inquiries/ContactInquiriesPage.jsx` | contactInquiryService | Redesigned C-073; permission `messages` |
| A75 | `/admin/contact-inquiries/:id` | ContactInquiryDetailsPage | `pages/admin/contact-inquiries/ContactInquiryDetailsPage.jsx` | contactInquiryService | Redesigned C-073; mark read/new, reply, delete |
| A76 | `/admin/pending-actions` | PendingActionsPage | `pages/admin/pending-actions/PendingActionsPage.jsx` | dashboardService |  |
| A77 | `/admin/newsletter` | NewsletterManagementPage | `pages/admin/newsletter/NewsletterManagementPage.jsx` | newsletterService, emailService | Redesigned C-082: subscribers, sent newsletters, write and send. Permission `content` |
| A78 | `/admin/newsletter/templates` | NewsletterTemplatesPage | `pages/admin/newsletter/NewsletterTemplatesPage.jsx` | emailService | Rebuilt C-082: real `marketing` email templates. Permission `settings` |
| A78a | `/admin/newsletter/write` | NewsletterWritePage | `pages/admin/newsletter/NewsletterWritePage.jsx` | newsletterService, emailService | C-146. Permission `content` |
| A78b | `/admin/newsletter/templates/new`, `/:id` | NewsletterTemplateFormPage | `pages/admin/newsletter/NewsletterTemplateFormPage.jsx` | emailService, newsletterService | C-146 |
| A79 | `/admin/activity-logs` | ActivityLogsPage | `pages/admin/activity-logs/ActivityLogsPage.jsx` | activityLogService | Super admin only (`GET /admin/logs`). Redesigned C-073: timeline by day |
| A80 | `/admin/activity-logs/:logId` | ActivityLogDetailPage | `pages/admin/activity-logs/ActivityLogDetailPage.jsx` | activityLogService | Super admin only. Redesigned C-073 |
| A81 | `/admin/reports` | ReportsPage | `pages/admin/reports/ReportsPage.jsx` | analyticsService | Real figures from `/admin/analytics/overview` (C-024); redesigned C-087 |

## Screen counts

- Public: **23** · Admin: **81** · plus the 404 page (`NotFoundPage`).
