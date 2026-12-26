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
| Software | `projects` | manage projects and project requests; the words and pictures of the Projects page (C-130, not Media) |
| CAO | `messages` | read and reply to contact inquiries and messages (C-133: CAO only) |
| Software | `settings` | change system, payment (Paystack) and SMTP settings |
| Training | `training_courses` | create and manage courses; the words and pictures of the Training and Programs pages (C-128, not Media) |
| Training | `enrollments` | approve/reject course applications (refunds need `transactions`) |
| CAO | `transactions` | view payments, refund, export |
| CAO | `jobs` | post and manage job listings; the words and pictures of the Jobs page (C-130, not Media) |
| CAO | `job_applications` | review job applications |
| — | *(super admin only)* | admin users (`/admin/users`), activity logs (`/admin/logs`) |

**Rules**
- Super admins pass every `checkPermission` check.
- An admin without the key gets **403** with a message naming the department that owns the action (user-friendly errors).
- The frontend can ask before showing an action: `GET /api/auth/check-permission/:permission`.
- **Accountability (DIDY, 2026-12-13):** every successful create, edit or delete by a signed-in admin is written to the activity log (who, what, which record, when, device) by `src/shared/middleware/activityTrail.ts`; modules that log their own detail (courses, jobs, users, blog) are not logged twice. Only the **names** of the fields sent are stored, never their values. `GET /admin/logs/record/:entity/:entityId` (super admin only) returns one record's history (who created it, who edited it last, the full list). Records older than this feature show "created before tracking began". Refunds, replies, sends, approvals and rejections are recorded as such (`REFUND_PAYMENT`, `REPLY_…`, `REJECT_…`), and a `status` word sent with the change (accepted, rejected, approved…) is stored so the history can say who accepted or rejected what. For payments the record key is the transaction **reference**.
- **Changing an admin's access** (`PUT /admin/users/:id/permissions`, super admin) needs a **reason** (3+ characters) and only real keys from the table above (unknown keys → 400). The activity log records what was added or removed, the reason and who changed it.
- **Assigned records (D-024).** Job applications and course applications each have an *assigned to* admin (plus who assigned and when). A super admin assigns one record or many at once; an admin with the section's key sees only the records assigned to them in lists, on the detail page, for status changes and for payment status, and gets "not found" for any other. New records start unassigned. Each assignment is written to the activity log. Role presets (Media, Training, CAO, Software) only tick switches on the Access screen; they are not roles.
- **Admins see only what their keys allow (D-023).** Every admin read and write route checks the key of its module. Left
  with a valid login only: `/auth/*` and the admin's own profile. The dashboard stats (`/admin/analytics/dashboard`: revenue,
  payments, refunds) need `transactions`. Reading a section without its key returns **403**.
- The frontend's `src/utils/permissions.js` uses an older role-based list (`VIEW_COURSES`, `CREATE_COURSE`…). It only hides
  UI; the backend is the real check. Aligning it to the keys above is **C-011**.

## Example admins (fictional)

| Name | Department | Keys |
| --- | --- | --- |
| Ama Mensah | Media | content, blog_articles, gallery, partnerships |
| Kofi Boateng | Training | training_courses, enrollments |
| Esi Owusu | CAO | transactions, jobs, job_applications, messages |
