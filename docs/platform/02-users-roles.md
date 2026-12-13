# 02 — Users, roles and departments

## Who uses the platform

| User | Account? | What they do |
| --- | --- | --- |
| Visitor (learner, job seeker, partner, client) | **No** | Reads pages, submits forms, pays through Paystack. Identified only by the email/phone on each form. |
| Admin (department staff) | Yes — role `admin` | Works in `/admin` within the permission keys a super admin gave them |
| Super admin | Yes — role `super_admin` | Everything, plus admin users, activity logs, and all permission checks bypassed |

Roles come from the `UserRole` enum (`super_admin`, `admin`). Account status: `active`, `pending_password` (created by a super
admin, must set a password), `deactivated`.

## Departments and permission keys

Source of truth: `PERMISSION_INFO` in `src/shared/middleware/permission.ts` (backend). An admin's `permissions` array holds
these keys; `department` (enum `Department`) is a label used for display and default permissions.

| Department | Permission key | Lets the admin… |
| --- | --- | --- |
| Media | `content` | manage CMS content, FAQs, testimonials, impact, newsletter |
| Media | `blog_articles` | create and edit blog articles |
| Media | `gallery` | manage gallery albums and media |
| Media | `partnerships` | manage partnership applications and partnerships |
| Software | `projects` | manage projects and project requests |
| Software / CAO | `messages` | read and reply to contact inquiries and messages |
| Software | `settings` | change system, payment (Paystack) and SMTP settings |
| Training | `training_courses` | create and manage courses |
| Training | `enrollments` | approve/reject course applications (refunds need `transactions`) |
| CAO | `transactions` | view payments, refund, export |
| CAO | `jobs` | post and manage job listings |
| CAO | `job_applications` | review job applications |
| — | *(super admin only)* | admin users (`/admin/users`), activity logs (`/admin/logs`) |

**Rules**
- Super admins pass every `checkPermission` check.
- An admin without the key gets **403** with a message naming the department that owns the action (user-friendly errors).
- The frontend can ask before showing an action: `GET /api/auth/check-permission/:permission`.
- **Admins see only what their keys allow (D-023).** Every admin read and write route checks the key of its module. Left
  with a valid login only: `GET /admin/analytics/dashboard` (stats are not yet filtered per key — C-042), `/auth/*` and the
  admin's own profile. Reading a section without its key returns **403**.
- The frontend's `src/utils/permissions.js` uses an older role-based list (`VIEW_COURSES`, `CREATE_COURSE`…). It only hides
  UI; the backend is the real check. Aligning it to the keys above is **C-011**.

## Example admins (fictional)

| Name | Department | Keys |
| --- | --- | --- |
| Ama Mensah | Media | content, blog_articles, gallery, partnerships |
| Kofi Boateng | Training | training_courses, enrollments |
| Esi Owusu | CAO | transactions, jobs, job_applications, messages |
