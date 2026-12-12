/**
 * Email Notification Service
 *
 * IMPORTANT (updated 2026-12-12): the backend sends every transactional email
 * itself, through AWS SES, as part of the request that triggers it. There are
 * NO `/api/email/*` endpoints on the API, so the frontend must not call any.
 *
 *   Email                               Sent by (backend)
 *   ----------------------------------  ---------------------------------------------
 *   Password reset link                 POST /api/auth/forgot-password
 *   Contact form confirmation + team    POST /api/contact
 *   Contact inquiry reply               POST /api/admin/contact-inquiries/:id/reply
 *   Job application confirmation        POST /api/jobs/applications
 *   Training application confirmation   POST /api/training/applications
 *   Partnership confirmation + team     POST /api/partnerships
 *   Newsletter subscription             POST /api/newsletter/subscribe
 *   Newsletter campaign                 POST /api/admin/newsletter/send
 *   Payment receipt                     Paystack webhook / verification flow
 *
 * The methods below are kept (with the same names) so existing components keep
 * working, but they no longer make network requests. They resolve immediately
 * with `{ handledByBackend: true }`. Remove the calls from components when you
 * next touch them; see docs/platform/CARRY-FORWARD.md (C-006).
 */

const handledByBackend = (what) => {
  if (import.meta.env?.DEV) {
    console.info(`[emailNotificationService] ${what}: sent by the backend, no frontend call needed`);
  }
  return Promise.resolve({ handledByBackend: true });
};

const emailNotificationService = {
  /** Backend: POST /api/auth/forgot-password sends the reset email. */
  sendPasswordResetEmail: async () => handledByBackend('password reset email'),

  /** No email verification flow exists on the API (admin accounts are created by a super admin). */
  sendVerificationEmail: async () => handledByBackend('verification email'),

  /** Backend: POST /api/contact sends the confirmation and the team notification. */
  sendContactConfirmation: async () => handledByBackend('contact confirmation'),

  /** Backend: POST /api/admin/contact-inquiries/:id/reply sends the reply (use contactInquiryService.replyToInquiry). */
  sendContactResponse: async () => handledByBackend('contact reply'),

  /** Backend: POST /api/jobs/applications sends the confirmation and the team notification. */
  sendJobApplicationConfirmation: async () => handledByBackend('job application confirmation'),

  /** Backend: POST /api/training/applications sends the confirmation. */
  sendTrainingApplicationConfirmation: async () => handledByBackend('training application confirmation'),

  /** Backend: POST /api/project-requests handles notifications. */
  sendProjectRequestConfirmation: async () => handledByBackend('project request confirmation'),

  /** Backend: POST /api/partnerships sends the confirmation and the team notification. */
  sendPartnershipApplicationConfirmation: async () => handledByBackend('partnership confirmation'),

  /** Backend: POST /api/newsletter/subscribe sends the welcome email. */
  sendNewsletterSubscriptionConfirmation: async () => handledByBackend('newsletter subscription confirmation'),

  /** Not supported by the API. */
  sendAbandonedFormRecovery: async () => handledByBackend('abandoned form recovery'),

  /** Not supported by the API. */
  sendCustomEmail: async () => handledByBackend('custom email'),

  /** Use newsletterService (POST /api/admin/newsletter/send) for campaigns. */
  sendNewsletterCampaign: async () => handledByBackend('newsletter campaign'),

  /** Not supported by the API. */
  getEmailPreferences: async () => ({ handledByBackend: true, preferences: null }),

  /** Not supported by the API. */
  updateEmailPreferences: async () => handledByBackend('email preferences'),
};

export default emailNotificationService;
