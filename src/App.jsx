import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './store';

import ScrollToTop from './components/ScrollToTop';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CookieConsentBanner from './components/CookieConsentBanner';
import AnalyticsTracker from './components/AnalyticsTracker';
import OfflineBanner from './components/states/OfflineBanner';
import NotificationSystem from './components/admin/shared/NotificationSystem';
import ProtectedRoute from './components/admin/layout/ProtectedRoute';
import ConfirmDialog from './components/admin/shared/ConfirmDialog';
import FullPageSkeleton from './components/common/FullPageSkeleton';
import RouteSkeleton from './components/common/RouteSkeleton';

// Eagerly load critical pages
import HomePage from './pages/public/home';
import NotFoundPage from './pages/public/NotFound';

// Redirect component that preserves query parameters
const RedirectWithQuery = ({ to }) => {
  const location = useLocation();
  return <Navigate to={`${to}${location.search}`} replace />;
};

// Lazy load other pages for better performance
const AboutPage = lazy(() => import('./pages/public/about'));
const ProjectsPage = lazy(() => import('./pages/public/projects'));
const ProjectRequestPage = lazy(() => import('./pages/public/projects/request'));
const ProjectDetailPage = lazy(() => import('./pages/public/projects/ProjectDetailPage'));
const ProjectPaymentPage = lazy(() => import('./pages/public/projects/ProjectPaymentPage'));
const ProjectPaymentSuccessPage = lazy(() => import('./pages/public/projects/ProjectPaymentSuccessPage'));
const ContactPage = lazy(() => import('./pages/public/contact'));
const NewsletterUnsubscribe = lazy(() => import('./pages/public/newsletter/Unsubscribe'));
const AdminPage = lazy(() => import('./pages/admin/DashboardPage'));
const LoginPage = lazy(() => import('./pages/admin/LoginPage'));
const ResetPasswordPage = lazy(() => import('./pages/admin/ResetPasswordPage'));
const AnalyticsPage = lazy(() => import('./pages/admin/AnalyticsPage'));
const UserJourneysPage = lazy(() => import('./pages/admin/tracking/UserJourneysPage'));
const AbandonedFormsPage = lazy(() => import('./pages/admin/tracking/AbandonedFormsPage'));
const WebsiteAnalyticsPage = lazy(() => import('./pages/admin/tracking/WebsiteAnalyticsPage'));
const UsersPage = lazy(() => import('./pages/admin/users/UsersPage'));
const AdministratorFormPage = lazy(() => import('./pages/admin/users/AdministratorFormPage'));
const SettingsPage = lazy(() => import('./pages/admin/settings/SettingsPage'));
const TrainingCoursesPage = lazy(() => import('./pages/admin/training/TrainingCoursesPage'));
const SmtpConfigPage = lazy(() => import('./pages/admin/settings/email/SmtpConfigPage'));
const EmailAddressesPage = lazy(() => import('./pages/admin/settings/email/EmailAddressesPage'));
const EmailTemplatesPage = lazy(() => import('./pages/admin/settings/email/EmailTemplatesPage'));
const EmailEditorPage = lazy(() => import('./pages/admin/settings/email/EmailEditorPage'));
const CourseApplicationsPage = lazy(() => import('./pages/admin/training/CourseApplicationsPage'));
const ApplicationDetailsPage = lazy(() => import('./pages/admin/training/ApplicationDetailsPage'));
const CourseFormPage = lazy(() => import('./pages/admin/training/CourseFormPage'));
const CourseDetailsPage = lazy(() => import('./pages/admin/training/CourseDetailsPage'));
const JobsManagementPage = lazy(() => import('./pages/admin/jobs/JobsManagementPage'));
const JobFormPage = lazy(() => import('./pages/admin/jobs/JobFormPage'));
const JobDetailsPage = lazy(() => import('./pages/admin/jobs/JobDetailsPage'));
const JobApplicationDetailsPage = lazy(() => import('./pages/admin/jobs/JobApplicationDetailsPage'));
const BlogManagementPage = lazy(() => import('./pages/admin/blog/BlogManagementPage'));
const BlogDetailsPage = lazy(() => import('./pages/admin/blog/BlogDetailsPage'));
const BlogFormPage = lazy(() => import('./pages/admin/blog/BlogFormPage'));
const GalleryManagementPage = lazy(() => import('./pages/admin/gallery/GalleryManagementPage'));
const AlbumFormPage = lazy(() => import('./pages/admin/gallery/AlbumFormPage'));
const ProjectsManagementPage = lazy(() => import('./pages/admin/projects/ProjectsManagementPage'));
const ProjectFormPage = lazy(() => import('./pages/admin/projects/ProjectFormPage'));
const ProjectDetailsPage = lazy(() => import('./pages/admin/projects/ProjectDetailsPage'));
const ProjectRequestsManagementPage = lazy(() => import('./pages/admin/projects/ProjectRequestsManagementPage'));
const ProjectRequestDetailsPage = lazy(() => import('./pages/admin/projects/ProjectRequestDetailsPage'));
const FaqManagementPage = lazy(() => import('./pages/admin/faq/FaqManagementPage'));
const FaqFormPage = lazy(() => import('./pages/admin/faq/FaqFormPage'));
const TestimonialsManagementPage = lazy(() => import('./pages/admin/testimonials/TestimonialsManagementPage'));
const TestimonialsFormPage = lazy(() => import('./pages/admin/testimonials/TestimonialsFormPage'));
const PaymentsManagementPage = lazy(() => import('./pages/admin/payments/PaymentsManagementPage'));
const PaymentDetailsPage = lazy(() => import('./pages/admin/payments/PaymentDetailsPage'));
const PartnershipsManagementPage = lazy(() => import('./pages/admin/partnerships/PartnershipsManagementPage'));
const ContactInquiriesPage = lazy(() => import('./pages/admin/contact-inquiries/ContactInquiriesPage'));
const ContactInquiryDetailsPage = lazy(() => import('./pages/admin/contact-inquiries/ContactInquiryDetailsPage'));
const PendingActionsPage = lazy(() => import('./pages/admin/pending-actions/PendingActionsPage'));
const NewsletterManagementPage = lazy(() => import('./pages/admin/newsletter/NewsletterManagementPage'));
const NewsletterTemplatesPage = lazy(() => import('./pages/admin/newsletter/NewsletterTemplatesPage'));
const NewsletterWritePage = lazy(() => import('./pages/admin/newsletter/NewsletterWritePage'));
const NewsletterTemplateFormPage = lazy(() => import('./pages/admin/newsletter/NewsletterTemplateFormPage'));
const PartnershipDetailsPage = lazy(() => import('./pages/admin/partnerships/PartnershipDetailsPage'));
const ImpactManagementPage = lazy(() => import('./pages/admin/impact/ImpactManagementPage'));
const ImpactMetricFormPage = lazy(() => import('./pages/admin/impact/ImpactMetricFormPage'));
const ImpactStoryFormPage = lazy(() => import('./pages/admin/impact/ImpactStoryFormPage'));
const ActivityLogsPage = lazy(() => import('./pages/admin/activity-logs/ActivityLogsPage'));
const ActivityLogDetailPage = lazy(() => import('./pages/admin/activity-logs/ActivityLogDetailPage'));
const ReportsPage = lazy(() => import('./pages/admin/reports/ReportsPage'));
const AdminProfilePage = lazy(() => import('./pages/admin/profile/AdminProfilePage'));
const HeroSlidesManagementPage = lazy(() => import('./pages/admin/content/HeroSlidesManagementPage'));
const HeroSlideFormPage = lazy(() => import('./pages/admin/content/HeroSlideFormPage'));
const ServicesManagementPage = lazy(() => import('./pages/admin/content/ServicesManagementPage'));
const ServiceFormPage = lazy(() => import('./pages/admin/content/ServiceFormPage'));
const BenefitsManagementPage = lazy(() => import('./pages/admin/content/BenefitsManagementPage'));
const BenefitFormPage = lazy(() => import('./pages/admin/content/BenefitFormPage'));
const PartnershipStoryFormPage = lazy(() => import('./pages/admin/content/PartnershipStoryFormPage'));
const PageTextPage = lazy(() => import('./pages/admin/content/PageTextPage'));
const AboutEditorPage = lazy(() => import('./pages/admin/content/AboutEditorPage'));
const AboutQuoteManagementPage = lazy(() => import('./pages/admin/content/AboutQuoteManagementPage'));
const PartnershipContentManagementPage = lazy(() => import('./pages/admin/content/PartnershipContentManagementPage'));
const WorkWithUsManagementPage = lazy(() => import('./pages/admin/content/WorkWithUsManagementPage'));
const QAManagementPage = lazy(() => import('./pages/admin/content/QAManagementPage'));
const FaqPage = lazy(() => import('./pages/public/faq'));
const ImpactPage = lazy(() => import('./pages/public/impact'));
const PartnershipPage = lazy(() => import('./pages/public/partnership'));
const CollaborationModelsPage = lazy(() => import('./pages/public/collaboration-models/CollaborationModels'));
const OurServicesPage = lazy(() => import('./pages/public/our-services/OurServices'));
const WorkWithUsPage = lazy(() => import('./pages/public/work-with-us/WorkWithUs'));
const QualityAssurancePage = lazy(() => import('./pages/public/quality-assurance/QualityAssurance'));
const PartnershipApplicationPage = lazy(() => import('./pages/public/partnership/apply'));
const TrainingPage = lazy(() => import('./pages/public/training'));
const CourseDetailPage = lazy(() => import('./pages/public/training/CourseDetailPage'));
const CourseApplicationPage = lazy(() => import('./pages/public/training/CourseApplicationPage'));
const ApplicationSuccessPage = lazy(() => import('./pages/public/training/ApplicationSuccessPage'));
const TrainingPaymentPage = lazy(() => import('./pages/public/training/PaymentPage'));
const TrainingPaymentVerificationPage = lazy(() => import('./pages/public/training/PaymentVerificationPage'));
const TrainingPaymentSuccessPage = lazy(() => import('./pages/public/training/PaymentSuccessPage'));
const TrainingContactPage = lazy(() => import('./pages/public/training/contact'));
const TrainingProgramsPage = lazy(() => import('./pages/public/training/programs'));
const BasicProgramsRoute = lazy(() => import('./pages/public/training/programs/basic'));
const IntermediateProgramsRoute = lazy(() => import('./pages/public/training/programs/intermediate'));
const AdvancedProgramsRoute = lazy(() => import('./pages/public/training/programs/advanced'));
const MaturedProgramsRoute = lazy(() => import('./pages/public/training/programs/matured'));
const InternshipProgramsRoute = lazy(() => import('./pages/public/training/programs/internship'));
const GalleryPage = lazy(() => import('./pages/public/gallery'));
const AlbumDetailPage = lazy(() => import('./pages/public/gallery/AlbumDetailPage'));
const BlogPage = lazy(() => import('./pages/public/blog'));
const BlogDetailPage = lazy(() => import('./pages/public/blog/detail'));
const JobsPage = lazy(() => import('./pages/public/jobs'));
const JobDetailPage = lazy(() => import('./pages/public/jobs/detail'));
const JobApplicationPage = lazy(() => import('./pages/public/jobs/apply'));

// Legacy top-bar loader is retained but we use a full-page skeleton for Suspense fallback
const PageLoader = () => (
  <div className="fixed top-0 left-0 w-full h-[3px] bg-transparent z-[9999] pointer-events-none overflow-hidden">
    <div className="h-full w-[50%] bg-[#004fa2] animate-[youtubeBar_1.5s_infinite_ease-in-out]"></div>
  </div>
);

// Add custom keyframe for the loader
const style = document.createElement('style');
style.textContent = `
  @keyframes youtubeBar {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(200%); }
  }
`;
document.head.appendChild(style);

function App() {
  const location = useLocation();

  // ============================================================
  // SUBDOMAIN DETECTION
  // ============================================================
  // Checks the browser's current hostname to decide which "app"
  // to render. On admin.zyratechhub.com (or admin.localhost for
  // local testing) we show ONLY the admin portal. On every other
  // hostname we show the public website with zero admin exposure.
  // ============================================================
  const currentHostname = window.location.hostname;
  const isLocalDev = currentHostname === 'localhost' || currentHostname === '127.0.0.1';
  // admin.zyratechhub.com (production admin) and admin-staging.zyratechhub.com (staging admin)
  const isAdminDomain = /^admin[.-]/.test(currentHostname) || (isLocalDev && location.pathname.startsWith('/admin'));

  // ============================================================
  // BRANCH 1 — ADMIN PORTAL  (admin.zyratechhub.com)
  // ============================================================
  // No public Navbar, Footer, or CookieConsentBanner.
  // The root "/" redirects straight to the login screen.
  // RBAC is enforced by <ProtectedRoute requiredRole="...">
  // ============================================================
  if (isAdminDomain) {
    return (
      <Provider store={store}>
        <div className="flex flex-col min-h-screen">
          <ScrollToTop />
          <OfflineBanner />

          <main className="flex-grow">
            <Suspense fallback={<FullPageSkeleton />}>
              <Routes>
                {/* Entry points */}
                <Route path="/" element={<Navigate to="/admin/login" replace />} />
                <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
                <Route path="/admin/login" element={<LoginPage />} />
                <Route path="/admin/reset-password" element={<ResetPasswordPage />} />

                {/* Dashboard & Core */}
                <Route path="/admin/dashboard" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
                <Route path="/admin/profile" element={<ProtectedRoute><AdminProfilePage /></ProtectedRoute>} />

                {/* Super-Admin Only: Users, Analytics, Settings */}
                <Route path="/admin/users" element={<ProtectedRoute requiredRole="super_admin"><UsersPage /></ProtectedRoute>} />
                <Route path="/admin/users/new" element={<ProtectedRoute requiredRole="super_admin"><AdministratorFormPage /></ProtectedRoute>} />
                <Route path="/admin/users/edit/:id" element={<ProtectedRoute requiredRole="super_admin"><AdministratorFormPage /></ProtectedRoute>} />
                <Route path="/admin/analytics" element={<ProtectedRoute requiredRole="super_admin"><AnalyticsPage /></ProtectedRoute>} />
                <Route path="/admin/tracking/user-journeys" element={<ProtectedRoute requiredRole="super_admin"><UserJourneysPage /></ProtectedRoute>} />
                <Route path="/admin/tracking/abandoned-forms" element={<ProtectedRoute requiredRole="super_admin"><AbandonedFormsPage /></ProtectedRoute>} />
                <Route path="/admin/tracking/website-analytics" element={<ProtectedRoute requiredRole="super_admin"><WebsiteAnalyticsPage /></ProtectedRoute>} />
                <Route path="/admin/settings" element={<ProtectedRoute requiredRole="super_admin"><SettingsPage /></ProtectedRoute>} />


                {/* Email Management */}
                <Route path="/admin/settings/email/smtp" element={<ProtectedRoute><SmtpConfigPage /></ProtectedRoute>} />
                <Route path="/admin/settings/email/addresses" element={<ProtectedRoute><EmailAddressesPage /></ProtectedRoute>} />
                <Route path="/admin/settings/email/templates" element={<ProtectedRoute requiredRole="super_admin"><EmailTemplatesPage /></ProtectedRoute>} />
                <Route path="/admin/settings/email/templates/:name" element={<ProtectedRoute requiredRole="super_admin"><EmailEditorPage /></ProtectedRoute>} />
                {/* CMS Content Management */}
                <Route path="/admin/content/hero" element={<ProtectedRoute><HeroSlidesManagementPage /></ProtectedRoute>} />
                <Route path="/admin/content/hero/add" element={<ProtectedRoute><HeroSlideFormPage /></ProtectedRoute>} />
                <Route path="/admin/content/hero/edit/:id" element={<ProtectedRoute><HeroSlideFormPage /></ProtectedRoute>} />
                <Route path="/admin/content/services" element={<ProtectedRoute><ServicesManagementPage /></ProtectedRoute>} />
                <Route path="/admin/content/services/add" element={<ProtectedRoute><ServiceFormPage /></ProtectedRoute>} />
                <Route path="/admin/content/services/edit/:id" element={<ProtectedRoute><ServiceFormPage /></ProtectedRoute>} />
                <Route path="/admin/content/benefits" element={<ProtectedRoute><BenefitsManagementPage /></ProtectedRoute>} />
                <Route path="/admin/content/benefits/add" element={<ProtectedRoute><BenefitFormPage /></ProtectedRoute>} />
                <Route path="/admin/content/benefits/edit/:id" element={<ProtectedRoute><BenefitFormPage /></ProtectedRoute>} />
                <Route path="/admin/content/about" element={<ProtectedRoute><AboutQuoteManagementPage /></ProtectedRoute>} />
                <Route path="/admin/content/page-text" element={<ProtectedRoute><PageTextPage key="website" /></ProtectedRoute>} />
                <Route path="/admin/jobs/page-text" element={<ProtectedRoute><PageTextPage key="jobs" team="jobs" /></ProtectedRoute>} />
                <Route path="/admin/projects/page-text" element={<ProtectedRoute><PageTextPage key="projects" team="projects" /></ProtectedRoute>} />
                <Route path="/admin/training/page-text" element={<ProtectedRoute><PageTextPage key="training" team="training" /></ProtectedRoute>} />
                <Route path="/admin/content/about-page" element={<ProtectedRoute><AboutEditorPage /></ProtectedRoute>} />
                <Route path="/admin/content/partnership" element={<ProtectedRoute><PartnershipContentManagementPage /></ProtectedRoute>} />
                <Route path="/admin/content/partnership/story/add" element={<ProtectedRoute><PartnershipStoryFormPage /></ProtectedRoute>} />
                <Route path="/admin/content/partnership/story/edit/:id" element={<ProtectedRoute><PartnershipStoryFormPage /></ProtectedRoute>} />
                <Route path="/admin/content/work-with-us" element={<ProtectedRoute><WorkWithUsManagementPage /></ProtectedRoute>} />
                <Route path="/admin/content/quality-assurance" element={<ProtectedRoute><QAManagementPage /></ProtectedRoute>} />

                {/* Training Management */}
                <Route path="/admin/training" element={<ProtectedRoute><TrainingCoursesPage /></ProtectedRoute>} />
                <Route path="/admin/training/new" element={<ProtectedRoute><CourseFormPage /></ProtectedRoute>} />
                <Route path="/admin/training/edit/:id" element={<ProtectedRoute><CourseFormPage /></ProtectedRoute>} />
                <Route path="/admin/training/view/:id" element={<ProtectedRoute><CourseDetailsPage /></ProtectedRoute>} />
                <Route path="/admin/course-applications" element={<ProtectedRoute><CourseApplicationsPage /></ProtectedRoute>} />
                <Route path="/admin/training/applications/:id" element={<ProtectedRoute><ApplicationDetailsPage /></ProtectedRoute>} />

                {/* Jobs Management */}
                <Route path="/admin/jobs" element={<ProtectedRoute><JobsManagementPage /></ProtectedRoute>} />
                <Route path="/admin/jobs/new" element={<ProtectedRoute><JobFormPage /></ProtectedRoute>} />
                <Route path="/admin/jobs/edit/:id" element={<ProtectedRoute><JobFormPage /></ProtectedRoute>} />
                <Route path="/admin/jobs/:id" element={<ProtectedRoute><JobDetailsPage /></ProtectedRoute>} />
                <Route path="/admin/jobs/applications/:id" element={<ProtectedRoute><JobApplicationDetailsPage /></ProtectedRoute>} />

                {/* Blog Management */}
                <Route path="/admin/blog" element={<ProtectedRoute><BlogManagementPage /></ProtectedRoute>} />
                <Route path="/admin/blog/new" element={<ProtectedRoute><BlogFormPage /></ProtectedRoute>} />
                <Route path="/admin/blog/edit/:id" element={<ProtectedRoute><BlogFormPage /></ProtectedRoute>} />
                <Route path="/admin/blog/:id" element={<ProtectedRoute><BlogDetailsPage /></ProtectedRoute>} />

                {/* Gallery Management */}
                <Route path="/admin/gallery" element={<ProtectedRoute><GalleryManagementPage /></ProtectedRoute>} />
                <Route path="/admin/gallery/new" element={<ProtectedRoute><AlbumFormPage /></ProtectedRoute>} />
                <Route path="/admin/gallery/edit/:id" element={<ProtectedRoute><AlbumFormPage /></ProtectedRoute>} />
                <Route path="/admin/gallery/:id" element={<ProtectedRoute><AlbumFormPage /></ProtectedRoute>} />

                {/* Projects Management */}
                <Route path="/admin/projects" element={<ProtectedRoute><ProjectsManagementPage /></ProtectedRoute>} />
                <Route path="/admin/projects/new" element={<ProtectedRoute><ProjectFormPage /></ProtectedRoute>} />
                <Route path="/admin/projects/edit/:id" element={<ProtectedRoute><ProjectFormPage /></ProtectedRoute>} />
                <Route path="/admin/projects/:id" element={<ProtectedRoute><ProjectDetailsPage /></ProtectedRoute>} />
                <Route path="/admin/project-requests" element={<ProtectedRoute><ProjectRequestsManagementPage /></ProtectedRoute>} />
                <Route path="/admin/project-requests/:id" element={<ProtectedRoute><ProjectRequestDetailsPage /></ProtectedRoute>} />

                {/* FAQ Management */}
                <Route path="/admin/faq" element={<ProtectedRoute><FaqManagementPage /></ProtectedRoute>} />
                <Route path="/admin/faq/new" element={<ProtectedRoute><FaqFormPage /></ProtectedRoute>} />
                <Route path="/admin/faq/edit/:id" element={<ProtectedRoute><FaqFormPage /></ProtectedRoute>} />

                {/* Testimonials Management */}
                <Route path="/admin/testimonials" element={<ProtectedRoute><TestimonialsManagementPage /></ProtectedRoute>} />
                <Route path="/admin/testimonials/new" element={<ProtectedRoute><TestimonialsFormPage /></ProtectedRoute>} />
                <Route path="/admin/testimonials/edit/:id" element={<ProtectedRoute><TestimonialsFormPage /></ProtectedRoute>} />

                {/* Payments */}
                <Route path="/admin/payments" element={<ProtectedRoute><PaymentsManagementPage /></ProtectedRoute>} />
                <Route path="/admin/payments/:reference" element={<ProtectedRoute><PaymentDetailsPage /></ProtectedRoute>} />

                {/* Impact Management */}
                <Route path="/admin/impact" element={<ProtectedRoute><ImpactManagementPage /></ProtectedRoute>} />
                <Route path="/admin/impact/metrics/new" element={<ProtectedRoute><ImpactMetricFormPage /></ProtectedRoute>} />
                <Route path="/admin/impact/metrics/:id" element={<ProtectedRoute><ImpactMetricFormPage /></ProtectedRoute>} />
                <Route path="/admin/impact/stories/new" element={<ProtectedRoute><ImpactStoryFormPage /></ProtectedRoute>} />
                <Route path="/admin/impact/stories/:id" element={<ProtectedRoute><ImpactStoryFormPage /></ProtectedRoute>} />

                {/* Inquiries & Communications */}
                <Route path="/admin/partnerships" element={<ProtectedRoute><PartnershipsManagementPage /></ProtectedRoute>} />
                <Route path="/admin/partnerships/:id" element={<ProtectedRoute><PartnershipDetailsPage /></ProtectedRoute>} />
                <Route path="/admin/contact-inquiries" element={<ProtectedRoute><ContactInquiriesPage /></ProtectedRoute>} />
                <Route path="/admin/contact-inquiries/:id" element={<ProtectedRoute><ContactInquiryDetailsPage /></ProtectedRoute>} />
                <Route path="/admin/pending-actions" element={<ProtectedRoute><PendingActionsPage /></ProtectedRoute>} />
                <Route path="/admin/newsletter" element={<ProtectedRoute><NewsletterManagementPage /></ProtectedRoute>} />
                <Route path="/admin/newsletter/templates" element={<ProtectedRoute><NewsletterTemplatesPage /></ProtectedRoute>} />
                <Route path="/admin/newsletter/write" element={<ProtectedRoute><NewsletterWritePage /></ProtectedRoute>} />
                <Route path="/admin/newsletter/templates/new" element={<ProtectedRoute><NewsletterTemplateFormPage key="new" /></ProtectedRoute>} />
                <Route path="/admin/newsletter/templates/:id" element={<ProtectedRoute><NewsletterTemplateFormPage /></ProtectedRoute>} />

                {/* Activity & Reports */}
                <Route path="/admin/activity-logs" element={<ProtectedRoute><ActivityLogsPage /></ProtectedRoute>} />
                <Route path="/admin/activity-logs/:logId" element={<ProtectedRoute><ActivityLogDetailPage /></ProtectedRoute>} />
                <Route path="/admin/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />

                {/* Catch-all: any unknown path on the admin subdomain goes to login */}
                <Route path="*" element={<Navigate to="/admin/login" replace />} />
              </Routes>
            </Suspense>
          </main>

          {/* Global Confirm Dialog for admin actions */}
          <ConfirmDialog />
        </div>
      </Provider>
    );
  }

  // ============================================================
  // BRANCH 2 — PUBLIC WEBSITE  (zyratechhub.com)
  // ============================================================
  // The public site has NO admin routes whatsoever. If a visitor
  // tries zyratechhub.com/admin they will hit the 404 catch-all.
  // ============================================================

  // Determine which pages need the navbar / footer hidden
  const isProjectsPage = location.pathname.startsWith('/projects');
  const isTrainingPage = location.pathname.startsWith('/training');
  const isJobApplicationPage = location.pathname.includes('/jobs/') && location.pathname.includes('/apply');
  const isContactWithService = location.pathname === '/contact' && location.state?.from;

  const hideMainNavbar = isProjectsPage || isContactWithService || isTrainingPage || isJobApplicationPage;
  const hideMainFooter = isProjectsPage || isContactWithService || isJobApplicationPage;

  return (
    <Provider store={store}>
      <div className="flex flex-col min-h-screen">
        {/* Scroll to top on route change */}
        <ScrollToTop />

        {/* Global Notification System - for all toasts/alerts */}
        <NotificationSystem />

        {/* Cookie Consent Banner */}
        <CookieConsentBanner />
        <AnalyticsTracker />

        {/* Five states — Offline banner (public site) */}
        <OfflineBanner />

        {/* Only show main Navbar if NOT on projects / training / job-apply pages */}
        {!hideMainNavbar && <Navbar />}

        <main className="flex-grow">
          <Suspense fallback={<FullPageSkeleton />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<Suspense fallback={<RouteSkeleton variant="about" />}><AboutPage /></Suspense>} />
              <Route path="/projects" element={<Suspense fallback={<RouteSkeleton variant="projects" />}><ProjectsPage /></Suspense>} />
              <Route path="/projects/request" element={<Suspense fallback={<RouteSkeleton variant="projects" />}><ProjectRequestPage /></Suspense>} />
              <Route path="/projects/payment/:projectRequestId" element={<Suspense fallback={<RouteSkeleton variant="projects" />}><ProjectPaymentPage /></Suspense>} />
              <Route path="/projects/payment-success" element={<Suspense fallback={<RouteSkeleton variant="projects" />}><ProjectPaymentSuccessPage /></Suspense>} />
              <Route path="/projects/:id" element={<Suspense fallback={<RouteSkeleton variant="projects" />}><ProjectDetailPage /></Suspense>} />
              <Route path="/contact" element={<Suspense fallback={<RouteSkeleton variant="default" />}><ContactPage /></Suspense>} />
              <Route path="/newsletter/unsubscribe" element={<Suspense fallback={<RouteSkeleton variant="default" />}><NewsletterUnsubscribe /></Suspense>} />

              {/* Service Pages – legacy redirects */}
              <Route path="/services/education" element={<Navigate to="/training" replace />} />
              <Route path="/services/education/*" element={<Navigate to="/training" replace />} />
              <Route path="/services/manufacturing" element={<Navigate to="/contact" replace />} />
              <Route path="/services/manufacturing/*" element={<Navigate to="/contact" replace />} />
              <Route path="/services/software" element={<Navigate to="/contact" replace />} />
              <Route path="/services/software/*" element={<Navigate to="/contact" replace />} />
              <Route path="/services/open-labs" element={<Navigate to="/contact" replace />} />
              <Route path="/services/open-labs/*" element={<Navigate to="/contact" replace />} />
              <Route path="/services/projectShowcase" element={<Navigate to="/projects" replace />} />
              <Route path="/donate" element={<Navigate to="/contact" replace />} />
              <Route path="/donate/*" element={<Navigate to="/contact" replace />} />

              {/* Other Pages */}
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/impact" element={<ImpactPage />} />
              <Route path="/partner" element={<PartnershipPage />} />
              <Route path="/partner/apply" element={<PartnershipApplicationPage />} />
              <Route path="/collaboration-models" element={<CollaborationModelsPage />} />
              <Route path="/our-services" element={<OurServicesPage />} />
              <Route path="/work-with-us" element={<WorkWithUsPage />} />
              <Route path="/quality-assurance" element={<QualityAssurancePage />} />

              {/* Training */}
              <Route path="/training" element={<Suspense fallback={<RouteSkeleton variant="training" />}><TrainingPage /></Suspense>} />
              <Route path="/training/contact" element={<TrainingContactPage />} />
              <Route path="/training/programs" element={<Suspense fallback={<RouteSkeleton variant="training" />}><TrainingProgramsPage /></Suspense>} />
              <Route path="/training/programs/basic" element={<BasicProgramsRoute />} />
              <Route path="/training/programs/intermediate" element={<IntermediateProgramsRoute />} />
              <Route path="/training/programs/advanced" element={<AdvancedProgramsRoute />} />
              <Route path="/training/programs/matured" element={<MaturedProgramsRoute />} />
              <Route path="/training/programs/internship" element={<InternshipProgramsRoute />} />
              <Route path="/training/course/:courseId" element={<CourseDetailPage />} />
              <Route path="/training/course/:courseId/apply" element={<CourseApplicationPage />} />
              <Route path="/training/application-success" element={<ApplicationSuccessPage />} />
              <Route path="/training/payment/:courseId" element={<TrainingPaymentPage />} />
              <Route path="/training/payment/verify" element={<TrainingPaymentVerificationPage />} />
              <Route path="/training/payment-success" element={<TrainingPaymentSuccessPage />} />

              {/* Gallery */}
              <Route path="/gallery" element={<Suspense fallback={<RouteSkeleton variant="default" />}><GalleryPage /></Suspense>} />
              <Route path="/gallery/album/:id" element={<Suspense fallback={<RouteSkeleton variant="default" />}><AlbumDetailPage /></Suspense>} />

              {/* Blog */}
              <Route path="/blog" element={<Suspense fallback={<RouteSkeleton variant="blog" />}><BlogPage /></Suspense>} />
              <Route path="/blog/:slug" element={<Suspense fallback={<RouteSkeleton variant="blog" />}><BlogDetailPage /></Suspense>} />

              {/* Jobs */}
              <Route path="/jobs" element={<Suspense fallback={<RouteSkeleton variant="jobs" />}><JobsPage /></Suspense>} />
              <Route path="/jobs/:id" element={<Suspense fallback={<RouteSkeleton variant="jobs" />}><JobDetailPage /></Suspense>} />
              <Route path="/jobs/:id/apply" element={<Suspense fallback={<RouteSkeleton variant="jobs" />}><JobApplicationPage /></Suspense>} />

              {/* Redirects for old/broken links */}
              <Route path="/labs" element={<Navigate to="/contact" replace />} />
              <Route path="/enroll" element={<Navigate to="/training" replace />} />
              <Route path="/programs" element={<Navigate to="/training/programs" replace />} />
              {/* Paystack callback - direct route (NOT redirect) */}
              <Route path="/payment/verify" element={<TrainingPaymentVerificationPage />} />
              <Route path="/payment/verify/" element={<TrainingPaymentVerificationPage />} />

              {/* 404 Catch-all — also catches /admin/* on the public domain */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        {!hideMainFooter && <Footer />}

        {/* Global Confirm Dialog */}
        <ConfirmDialog />
      </div>
    </Provider>
  );
}

export default App;



