# 05 — Data contract

Source of truth: `prisma/schema.prisma` in the backend repo (PostgreSQL on Supabase). Tables below are generated
from it on 2026-12-13 — **35 models, 14 enums**. When the schema changes, regenerate §4–§5 and review §2–§3 by hand.

## 1. Response envelope (every endpoint)

Success:
```json
{ "success": true, "message": "Text", "data": <object | { "data": [...], "pagination": {...} }> }
```
Error:
```json
{ "success": false, "error": { "message": "Text", "code": "VALIDATION_ERROR", "details": { "field": "reason" } } }
```
- Lists return `data.data` (array) and `data.pagination` (`page`, `limit`, `total`, `totalPages`). Frontend services read
  `response.data.data` — see `BACKEND_RESPONSE_TO_FRONTEND_API_FORMAT.md` (old backend doc) for history.
- The frontend shows `error.userMessage` (set in `src/services/api.js` from `error.message` / `message`).

## 2. Money

- Currency **GHS**, taken through **Paystack**. `Payment.amount` is a `Float` in **cedis** (e.g. `150.25`), *including*
  fees; `Payment.currency` defaults to `GHS`. The API converts to **pesewas** (`× 100`, rounded) only when calling
  Paystack (`src/modules/payments/service.ts`).
- **Project payments** (from a project request): the customer pays a **60 % deposit** plus a **processing fee of
  1.5 % + GHS 0.50**; `depositAmount`, `processingFee`, `balanceDue` are stored on the payment.
- Floats for money can round badly over many operations; moving to integer pesewas is **C-010**.
- Paystack secret/public keys and SMTP passwords live in the `Setting` table, **encrypted with AES-256-GCM** using
  `ENCRYPTION_KEY`. Changing `ENCRYPTION_KEY` makes stored keys unreadable → re-enter them in Admin → Settings (D-007).

## 3. State machines

| Entity | Field | Values | Rules |
| --- | --- | --- | --- |
| ContactInquiry | status | `new` → `read` → `replied` | only these three; reply endpoint sets `replied` and emails the sender |
| JobApplication | status | `pending` · `approved` · `rejected` | UI "Hire" = `approved` (D-011) |
| TrainingApplication | status | `pending` · `approved` · `rejected` (ApplicationStatus) | rejecting never refunds automatically; refund via `POST /admin/transactions/:reference/refund` |
| Payment | status | `pending` → `completed` \| `failed`; `completed` → `refunding` → `refunded` | refunds run in the background through Paystack |
| Refund | status | `pending` → `approved`\|`rejected` → `processing` → `completed`\|`failed` | approvals recorded in `RefundApproval` |
| TrainingCourse | status | `active` · `draft` · `archived` | publish = PATCH `/admin/training-courses/:id/publish`; an active course whose application deadline has passed is archived by the hourly job (C-065) |
| JobListing | status | `active` · `draft` · `closed` | |
| Content (blog, FAQ, testimonials, stories) | status | `published` · `draft` · `archived` | public endpoints return `published` only |
| User | status | `active` · `pending_password` · `deactivated` | never deleted in normal use; deactivate instead |
| KYC | status | `not_submitted` · `pending` · `verified` · `rejected` | submitted after first login |
| EmailTracking | status | `pending` → `sent` → `delivered` \| `bounced` · `opened` · `failed` · `permanently_failed` | SES events via `POST /webhooks/ses` |

## 4. Enums

- **UserRole**: `super_admin`, `admin`
- **AccountStatus**: `active`, `pending_password`, `deactivated`
- **KycStatus**: `not_submitted`, `pending`, `verified`, `rejected`
- **Department**: `Media`, `Software`, `Training`, `CAO`
- **ApplicationStatus**: `pending`, `approved`, `rejected`
- **PackageType**: `student_projects`, `business_projects`, `enterprise`
- **CourseCategory**: `basic`, `intermediate`, `advanced`, `internship`, `matured`
- **CourseStatus**: `active`, `draft`, `archived`
- **JobStatus**: `active`, `draft`, `closed`
- **ContentStatus**: `published`, `draft`, `archived`
- **PaymentStatus**: `pending`, `completed`, `failed`, `refunding`, `refunded`
- **EmailStatus**: `pending`, `sent`, `delivered`, `bounced`, `opened`, `failed`, `permanently_failed`
- **RefundStatus**: `pending`, `approved`, `rejected`, `processing`, `completed`, `failed`
- **RefundReason**: `customer_request`, `course_cancellation`, `payment_error`, `other`

## 5. Models (fields)

Generated 2026-12-13. Type ending `?` = optional. Attributes shortened.

### User

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `name` | `String` | // Full name (kept for compatibility) |
| `firstName` | `String?` |  |
| `lastName` | `String?` |  |
| `email` | `String` | @unique |
| `password` | `String` |  |
| `role` | `UserRole` | @default(admin) |
| `department` | `Department?` | // Official department: Media, Software, Training, CAO |
| `phone` | `String?` |  |
| `location` | `String?` |  |
| `bio` | `String?` |  |
| `permissions` | `String[]` | // e.g. ['blog_articles', 'gallery', 'training_courses'] |
| `avatar` | `String?` |  |
| `accountStatus` | `AccountStatus` | @default(pending_password) |
| `kycStatus` | `KycStatus` | @default(not_submitted) |
| `mustChangePassword` | `Boolean` | @default(true) |
| `twoFactorEnabled` | `Boolean` | @default(false) |
| `twoFactorSecret` | `String?` |  |
| `notificationPreferences` | `Json?` | // Stores JSON for preferences like { activityAlerts: true, ... } |
| `lastLogin` | `DateTime?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |
| `sessions` | `Session[]` |  |
| `kyc` | `KYC?` |  |
| `activityLogs` | `ActivityLog[]` |  |
| `passwordResetTokens` | `PasswordResetToken[]` |  |
| `reviewedTrainingApplications` | `TrainingApplication[]` | @relation("TrainingApplicationReviewer") |
| `assignedJobApplications` | `JobApplication[]` | @relation("JobApplicationAssignee") |
| `assignedTrainingApplications` | `TrainingApplication[]` | @relation("TrainingApplicationAssignee") |

### Session

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `user` | `User` | @relation(fields: [userId], references: [id], onDelete: Cascade) |
| `userId` | `String` |  |
| `token` | `String` |  |
| `refreshToken` | `String` | @unique |
| `ipAddress` | `String?` |  |
| `userAgent` | `String?` |  |
| `expiresAt` | `DateTime` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### KYC

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `user` | `User` | @relation(fields: [userId], references: [id], onDelete: Cascade) |
| `userId` | `String` | @unique |
| `documentType` | `String` | // national_id \| passport \| drivers_license |
| `documentUrl` | `String` | front of the card, or the passport photo page |
| `documentBackUrl` | `String?` | back of the card; required for `national_id` and `drivers_license` (C-078, migration `20270210000000_kyc_document_back`) |
| `status` | `String` | @default("pending") |
| `reviewNotes` | `String?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### TrainingCourse

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `title` | `String` |  |
| `category` | `CourseCategory` |  |
| `duration` | `String` | // e.g. "8 weeks" |
| `applicationDeadline` | `DateTime?` | C-065: last day to apply; required to publish; closed from the next day (Ghana time). `deadline` (text) mirrors it as YYYY-MM-DD |
| `discountPercent` | `Int?` | C-065: 1–90 |
| `discountEndsAt` | `DateTime?` | C-065: last day of the discount; empty = until removed |
| `cohorts` | `String[]` | C-065: intakes offered on the application form |
| `level` | `String` | // e.g. "Intermediate" |
| `price` | `String` | // e.g. "GHS 2,800" |
| `description` | `String?` |  |
| `topics` | `String[]` |  |
| `instructor` | `String?` |  |
| `format` | `String?` | // e.g. "Online + Onsite" |
| `status` | `CourseStatus` | @default(draft) |
| `enrollmentCount` | `Int` | @default(0) |
| `image` | `String?` | // Course cover/hero image URL (uploaded via gallery) |
| `slug` | `String?` | @unique // URL-friendly slug (e.g. "python-data-analysis") |
| `badge` | `String?` | // e.g. "Popular", "Bestseller", "Premium" |
| `iconKey` | `String?` | // Frontend icon identifier (e.g. "code", "cloud", "shield") |
| `longDescription` | `String?` | // Extended course description (rich text) |
| `programOverview` | `String?` | // Brief overview paragraph |
| `heroInfoText` | `String?` | // Hero section subtitle text |
| `schedule` | `String?` | // e.g. "Weekdays 6PM-8PM" |
| `deadline` | `String?` | // e.g. "Rolling Admission" or "2026-10-15" |
| `originalPrice` | `String?` | // Strike-through price (e.g. "GHS 3,500") |
| `participants` | `String?` | // e.g. "15-20" |
| `certificate` | `String?` | // Certificate name (e.g. "Python Data Analysis Certificate") |
| `rating` | `Float?` | @default(0) // Average course rating |
| `reviews` | `Int?` | @default(0) // Number of reviews |
| `programmeObjectives` | `Json?` | // JSON array of { title, description } objects |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |
| `applications` | `TrainingApplication[]` |  |
| `payments` | `Payment[]` |  |

### TrainingApplication

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `course` | `TrainingCourse` | @relation(fields: [courseId], references: [id]) |
| `courseId` | `String` |  |
| `fullName` | `String` |  |
| `emailAddress` | `String` |  |
| `phoneNumber` | `String` |  |
| `country` | `String` |  |
| `currentLocation` | `String` |  |
| `educationLevel` | `String` | // JHS / SHS \| Diploma \| Undergraduate \| Graduate \| Other |
| `preferredCohort` | `String` | // January to April \| April to July \| July to October |
| `learningMode` | `String` | // Online \| Onsite \| Hybrid |
| `message` | `String?` |  |
| `cvFileUrl` | `String?` |  |
| `motivationStatement` | `String?` |  |
| `linkedinUrl` | `String?` |  |
| `websiteUrl` | `String?` |  |
| `status` | `ApplicationStatus` | @default(pending) |
| `reviewedBy` | `String?` |  |
| `reviewer` | `User?` | @relation("TrainingApplicationReviewer", fields: [reviewedBy], references: [id], |
| `reviewedAt` | `DateTime?` |  |
| `reviewNotes` | `String?` |  |
| `assignedToId` | `String?` |  |
| `assignedTo` | `User?` | @relation("TrainingApplicationAssignee", fields: [assignedToId], references: [id |
| `assignedById` | `String?` |  |
| `assignedAt` | `DateTime?` |  |
| `notificationSent` | `Boolean` | @default(false) |
| `notifiedAt` | `DateTime?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |
| `payments` | `Payment[]` |  |

### Payment

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `course` | `TrainingCourse?` | @relation(fields: [courseId], references: [id]) |
| `courseId` | `String?` |  |
| `trainingApplication` | `TrainingApplication?` | @relation(fields: [trainingApplicationId], references: [id]) |
| `trainingApplicationId` | `String?` |  |
| `applicationId` | `String?` | // Legacy reference - kept for backward compatibility |
| `projectRequest` | `ProjectRequest?` | @relation(fields: [projectRequestId], references: [id]) |
| `projectRequestId` | `String?` |  |
| `projectTitle` | `String?` |  |
| `projectType` | `String?` |  |
| `paymentType` | `String` | @default("training") |
| `studentName` | `String` |  |
| `studentEmail` | `String` |  |
| `amount` | `Float` | // Total amount charged (including fees) |
| `currency` | `String` | @default("GHS") |
| `reference` | `String` | @unique |
| `paymentMethod` | `String?` | // mobile_money \| card \| bank |
| `status` | `PaymentStatus` | @default(pending) |
| `paystackResponse` | `String?` | // Raw Paystack response JSON |
| `refundReason` | `String?` |  |
| `refundMethod` | `String?` |  |
| `processingNotes` | `String?` | // Notes on refund processing status and errors |
| `depositAmount` | `Float?` | // Actual deposit/payment amount (excluding fees) |
| `depositPercentage` | `Float?` | // Percentage of total project (e.g., 30 for 30%) |
| `processingFee` | `Float?` | @default(0) // Platform/payment processing fee |
| `totalProjectBudget` | `Float?` | // Full project budget (for projects) |
| `balanceDue` | `Float?` | // Remaining balance to be paid |
| `paymentPhase` | `String?` | // 'deposit' \| 'milestone_1' \| 'milestone_2' \| 'final' |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |
| `paidAt` | `DateTime?` |  |
| `refundedAt` | `DateTime?` |  |
| `emailTracking` | `EmailTracking[]` |  |
| `refunds` | `Refund[]` |  |

### JobListing

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `title` | `String` |  |
| `department` | `String?` |  |
| `location` | `String?` |  |
| `type` | `String?` | // full-time \| part-time \| contract \| internship |
| `level` | `String?` | // entry \| mid \| senior |
| `description` | `String?` |  |
| `requirements` | `String[]` |  |
| `responsibilities` | `String[]` |  |
| `benefits` | `String[]` |  |
| `salary` | `String?` |  |
| `status` | `JobStatus` | @default(draft) |
| `applicationDeadline` | `DateTime?` | // C-106: last day to apply; closed from the next day. Empty = no deadline. The API also returns `isExpired` |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |
| `applications` | `JobApplication[]` |  |

### JobApplication

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `job` | `JobListing` | @relation(fields: [jobId], references: [id]) |
| `jobId` | `String` |  |
| `firstName` | `String` |  |
| `lastName` | `String` |  |
| `email` | `String` |  |
| `city` | `String` |  |
| `phoneNumber` | `String` |  |
| `linkedin` | `String?` |  |
| `facebook` | `String?` |  |
| `twitter` | `String?` |  |
| `website` | `String?` |  |
| `message` | `String` |  |
| `resumeUrl` | `String` |  |
| `title` | `String?` |  |
| `legalAuthorization` | `String` |  |
| `workExperience` | `Int` |  |
| `residence` | `String` |  |
| `currentSalary` | `String` |  |
| `howDidYouKnowZyra` | `String` |  |
| `additionalDocumentUrl` | `String?` |  |
| `disability` | `String?` |  |
| `references` | `String?` |  |
| `howDidYouKnowJob` | `String?` |  |
| `backgroundCheck` | `String?` |  |
| `criminalCharges` | `String?` |  |
| `certifyTruth` | `Boolean` |  |
| `agreePrivacy` | `Boolean` |  |
| `coverLetter` | `String?` |  |
| `status` | `ApplicationStatus` | @default(pending) |
| `reviewedBy` | `String?` |  |
| `reviewedAt` | `DateTime?` |  |
| `reviewNotes` | `String?` |  |
| `assignedToId` | `String?` |  |
| `assignedTo` | `User?` | @relation("JobApplicationAssignee", fields: [assignedToId], references: [id], on |
| `assignedById` | `String?` |  |
| `assignedAt` | `DateTime?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### PartnershipApplication

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `organizationName` | `String` |  |
| `organizationType` | `String` | // corporate \| ngo \| educational \| government \| startup \| other |
| `website` | `String?` |  |
| `country` | `String` |  |
| `contactName` | `String` |  |
| `position` | `String` |  |
| `email` | `String` |  |
| `phone` | `String` |  |
| `partnershipType` | `String` |  |
| `interests` | `String[]` |  |
| `timeline` | `String?` | // immediate \| short \| medium \| long \| flexible |
| `message` | `String?` |  |
| `agreedToTerms` | `Boolean` | @default(false) |
| `logo` | `String` |  |
| `status` | `ApplicationStatus` | @default(pending) |
| `reviewedBy` | `String?` |  |
| `reviewedAt` | `DateTime?` |  |
| `reviewNotes` | `String?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### Partnership

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `name` | `String` |  |
| `description` | `String?` |  |
| `website` | `String?` |  |
| `logo` | `String?` |  |
| `contact` | `String?` | // Email |
| `partnershipType` | `String` |  |
| `status` | `String` | @default("active") // active \| inactive |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### ContactInquiry

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `fullName` | `String` |  |
| `email` | `String` |  |
| `phone` | `String?` |  |
| `inquiryType` | `String?` | // partnership \| collaboration \| general \| support \| media |
| `message` | `String` |  |
| `status` | `String` | @default("new") // new \| read \| replied |
| `adminReply` | `String?` | @db.Text |
| `repliedBy` | `String?` |  |
| `repliedAt` | `DateTime?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### Message

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `sender` | `String` |  |
| `email` | `String` |  |
| `subject` | `String?` |  |
| `content` | `String` |  |
| `isRead` | `Boolean` | @default(false) |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### NewsletterSubscriber

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `email` | `String` | @unique |
| `name` | `String?` |  |
| `status` | `String` | @default("subscribed") // subscribed \| unsubscribed |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### NewsletterCampaign

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `subject` | `String` |  |
| `content` | `String` | @db.Text |
| `plainTextContent` | `String` | @db.Text |
| `status` | `String` | @default("draft") // draft \| sending \| sent \| failed |
| `scheduledAt` | `DateTime?` |  |
| `sentAt` | `DateTime?` |  |
| `sentBy` | `String` | // Admin user ID who sent the campaign |
| `totalRecipients` | `Int` | @default(0) |
| `successfulSends` | `Int` | @default(0) |
| `failedSends` | `Int` | @default(0) |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### GalleryAlbum

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `title` | `String` |  |
| `description` | `String?` |  |
| `coverImageUrl` | `String?` |  |
| `status` | `ContentStatus` | @default(draft) |
| `category` | `String?` | @db.VarChar(100) // NEW: Optional category field |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |
| `media` | `GalleryMedia[]` |  |

### GalleryMedia

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `album` | `GalleryAlbum` | @relation(fields: [albumId], references: [id], onDelete: Cascade) |
| `albumId` | `String` |  |
| `title` | `String?` |  |
| `url` | `String` |  |
| `type` | `String` | @default("image") // image \| video |
| `category` | `String?` | @db.VarChar(100) // NEW: Optional category field |
| `order` | `Int` | @default(0) |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### BlogArticle

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `title` | `String` |  |
| `slug` | `String` | @unique |
| `content` | `String` |  |
| `excerpt` | `String?` |  |
| `coverImageUrl` | `String?` |  |
| `author` | `String?` |  |
| `tags` | `String[]` |  |
| `status` | `ContentStatus` | @default(draft) |
| `publishedAt` | `DateTime?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### Project

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `title` | `String` |  |
| `slug` | `String` | @unique |
| `category` | `String?` | // e.g., "Transportation", "Healthcare", etc. |
| `description` | `String?` |  |
| `coverImageUrl` | `String?` | // Main project image (also called "image" in frontend) |
| `technologies` | `String[]` |  |
| `clientName` | `String?` |  |
| `projectLink` | `String?` | // Optional external project URL |
| `teamSize` | `Int?` | // Number of team members |
| `progress` | `Int?` | // Project completion percentage (0-100) |
| `startDate` | `DateTime?` | // Project start date |
| `featured` | `Boolean` | @default(false) // Mark as featured on homepage |
| `status` | `ContentStatus` | @default(draft) |
| `completedAt` | `DateTime?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### ProjectRequest

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `fullName` | `String` |  |
| `email` | `String` |  |
| `phone` | `String` |  |
| `company` | `String?` |  |
| `projectTitle` | `String` |  |
| `description` | `String` |  |
| `projectType` | `String` | // e.g., mobile, desktop, ai, other |
| `packageType` | `PackageType` | // student-projects \| business-projects \| enterprise |
| `budget` | `String?` | // e.g., "$5,000 - $10,000" |
| `timeline` | `String?` | // e.g., "3-6 months" |
| `technologies` | `String[]` |  |
| `additionalNotes` | `String?` |  |
| `status` | `ApplicationStatus` | @default(pending) |
| `reviewedBy` | `String?` |  |
| `reviewedAt` | `DateTime?` |  |
| `reviewNotes` | `String?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |
| `payments` | `Payment[]` |  |

### FAQ

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `question` | `String` |  |
| `answer` | `String` |  |
| `category` | `String?` |  |
| `order` | `Int` | @default(0) |
| `status` | `ContentStatus` | @default(draft) |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### Testimonial

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `name` | `String` |  |
| `role` | `String?` |  |
| `organization` | `String?` |  |
| `content` | `String` |  |
| `avatarUrl` | `String?` |  |
| `rating` | `Int?` |  |
| `isFeatured` | `Boolean` | @default(false) |
| `status` | `ContentStatus` | @default(draft) |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### ImpactMetric

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `label` | `String` |  |
| `value` | `String` |  |
| `suffix` | `String?` |  |
| `description` | `String?` |  |
| `order` | `Int` | @default(0) |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### ImpactStory

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `title` | `String` |  |
| `description` | `String` |  |
| `personName` | `String?` |  |
| `personRole` | `String?` |  |
| `imageUrl` | `String?` |  |
| `status` | `ContentStatus` | @default(draft) |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### ContentItem

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `section` | `String` | // hero \| services \| benefits \| milestones \| timeline \| partnerships \| about-quo |
| `title` | `String?` |  |
| `subtitle` | `String?` |  |
| `description` | `String?` |  |
| `imageUrl` | `String?` |  |
| `ctaText` | `String?` |  |
| `ctaLink` | `String?` |  |
| `content` | `String?` | // JSON blob for extra section-specific fields |
| `order` | `Int` | @default(0) |
| `status` | `String` | @default("published") |
| `isVisible` | `Boolean` | @default(true) |
| `pillar` | `String?` |  |
| `backgroundImage` | `String?` |  |
| `cta1Text` | `String?` |  |
| `cta1Link` | `String?` |  |
| `cta2Text` | `String?` |  |
| `cta2Link` | `String?` |  |
| `icon` | `String?` |  |
| `highlights` | `String?` | // JSON for array |
| `year` | `String?` |  |
| `desc` | `String?` |  |
| `image` | `String?` |  |
| `link` | `String?` |  |
| `category` | `String?` | @db.VarChar(255) // Partner category/type |
| `impact` | `String?` | @db.Text // Partnership impact description |
| `quote` | `String?` |  |
| `authorName` | `String?` |  |
| `authorTitle` | `String?` |  |
| `authorImage` | `String?` |  |
| `stat1Value` | `String?` |  |
| `stat1Label` | `String?` |  |
| `stat2Value` | `String?` |  |
| `stat2Label` | `String?` |  |
| `stat3Value` | `String?` |  |
| `stat3Label` | `String?` |  |
| `hero` | `String?` | // JSON |
| `intro` | `String?` | // JSON |
| `tools` | `String?` | // JSON |
| `faq` | `String?` | // JSON |
| `standards` | `String?` | // JSON |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### ContentPage

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `section` | `String` | @unique // the page/section key |
| `content` | `String` | // JSON blob with all page content |
| `updatedBy` | `String?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### Setting

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `category` | `String` | // payment \| email \| sms \| analytics \| contact \| social \| features \| metadata \|  |
| `key` | `String` |  |
| `value` | `String` | // JSON string |
| `updatedBy` | `String?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### EmailAddress

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `type` | `String` | @unique // noreply \| support \| payments \| careers \| training \| partnerships \| pr |
| `email` | `String` |  |
| `displayName` | `String?` | // Display name for the sender |
| `description` | `String?` | // Purpose of this email address |
| `verified` | `Boolean` | @default(false) // AWS SES verification status |
| `enabled` | `Boolean` | @default(true) // Whether this email is active |
| `verifiedAt` | `DateTime?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### EmailTemplate

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `name` | `String` | @unique // Unique identifier (e.g., password_reset, welcome_email) |
| `subject` | `String` | // Email subject line with variable support |
| `htmlBody` | `String?` | @db.Text // HTML email body |
| `textBody` | `String` | @db.Text // Plain text email body (required for accessibility) |
| `description` | `String?` | // Admin notes about this template |
| `variables` | `String[]` | // List of available variables (e.g., ["{{name}}", "{{email}}"]) |
| `category` | `String` | // password_reset \| welcome \| notification \| transactional \| marketing |
| `fromType` | `String` | @default("noreply") // References EmailAddress.type |
| `isActive` | `Boolean` | @default(true) |
| `isSystem` | `Boolean` | @default(false) // System templates cannot be deleted |
| `content` | `Json?` | // Our own emails: the parts a super admin reworded (C-105) |
| `version` | `Int` | @default(1) // Template versioning |
| `lastUsedAt` | `DateTime?` |  |
| `createdBy` | `String?` | // Admin user ID who created the template |
| `updatedBy` | `String?` | // Admin user ID who last updated |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

### AuditLog

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `category` | `String` | // payment \| settings \| admin \| security |
| `action` | `String` | // created \| updated \| deleted \| tested |
| `entity` | `String` | // what was changed (e.g., paystack_key) |
| `oldValue` | `String?` | // previous value (encrypted if sensitive) |
| `newValue` | `String?` | // new value (encrypted if sensitive) |
| `userId` | `String?` | // who made the change |
| `ipAddress` | `String?` | // IP address of requester |
| `userAgent` | `String?` | // browser/client info |
| `status` | `String` | @default("success") // success \| failed |
| `reason` | `String?` | // reason if failed |
| `createdAt` | `DateTime` | @default(now()) |

### PasswordResetToken

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `user` | `User` | @relation(fields: [userId], references: [id], onDelete: Cascade) |
| `userId` | `String` |  |
| `token` | `String` | @unique |
| `expiresAt` | `DateTime` |  |
| `usedAt` | `DateTime?` |  |
| `createdAt` | `DateTime` | @default(now()) |

### ActivityLog

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `user` | `User?` | @relation(fields: [userId], references: [id], onDelete: SetNull) |
| `userId` | `String?` |  |
| `action` | `String` |  |
| `entity` | `String` |  |
| `entityId` | `String?` |  |
| `changes` | `String?` |  |
| `ipAddress` | `String?` |  |
| `userAgent` | `String?` |  |
| `deviceType` | `String?` |  |
| `deviceModel` | `String?` |  |
| `deviceBrand` | `String?` |  |
| `osName` | `String?` |  |
| `osVersion` | `String?` |  |
| `browserName` | `String?` |  |
| `browserVersion` | `String?` |  |
| `country` | `String?` |  |
| `region` | `String?` |  |
| `city` | `String?` |  |
| `postalCode` | `String?` |  |
| `latitude` | `Float?` |  |
| `longitude` | `Float?` |  |
| `timezone` | `String?` |  |
| `isp` | `String?` |  |
| `status` | `String` | @default("success") |
| `errorMessage` | `String?` |  |
| `createdAt` | `DateTime` | @default(now()) |

### EmailTracking

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `payment` | `Payment` | @relation(fields: [paymentId], references: [id], onDelete: Cascade) |
| `paymentId` | `String` |  |
| `recipientEmail` | `String` |  |
| `recipientName` | `String` |  |
| `subject` | `String` |  |
| `templateVersion` | `String` | @default("v1") |
| `status` | `EmailStatus` | @default(pending) |
| `sentAt` | `DateTime?` |  |
| `deliveredAt` | `DateTime?` |  |
| `bouncedAt` | `DateTime?` |  |
| `failedAt` | `DateTime?` |  |
| `firstOpenedAt` | `DateTime?` |  |
| `openCount` | `Int` | @default(0) |
| `errorMessage` | `String?` |  |
| `retryCount` | `Int` | @default(0) |
| `maxRetries` | `Int` | @default(3) |
| `nextRetryAt` | `DateTime?` |  |
| `permanentlyFailed` | `Boolean` | @default(false) |
| `sesMessageId` | `String?` | @unique |
| `sesResponse` | `Json?` |  |
| `encryptedContent` | `String?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |
| `openEvents` | `EmailOpenEvent[]` |  |

### EmailOpenEvent

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `emailTracking` | `EmailTracking` | @relation(fields: [emailTrackingId], references: [id], onDelete: Cascade) |
| `emailTrackingId` | `String` |  |
| `openedAt` | `DateTime` | @default(now()) |
| `anonymizedIp` | `String?` |  |
| `userAgent` | `String?` |  |
| `country` | `String?` |  |
| `city` | `String?` |  |

### Refund

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `payment` | `Payment` | @relation(fields: [paymentId], references: [id], onDelete: Cascade) |
| `paymentId` | `String` | @unique |
| `studentName` | `String` |  |
| `studentEmail` | `String` |  |
| `reason` | `RefundReason` |  |
| `reasonDetails` | `String?` |  |
| `refundAmount` | `Float` |  |
| `currency` | `String` | @default("GHS") |
| `status` | `RefundStatus` | @default(pending) |
| `requestedAt` | `DateTime` | @default(now()) |
| `approvedAt` | `DateTime?` |  |
| `completedAt` | `DateTime?` |  |
| `refundMethod` | `String?` |  |
| `processingNotes` | `String?` | // Notes on refund processing status and errors |
| `paystackRefId` | `String?` |  |
| `errorMessage` | `String?` |  |
| `retryCount` | `Int` | @default(0) |
| `maxRetries` | `Int` | @default(3) |
| `nextRetryAt` | `DateTime?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |
| `approval` | `RefundApproval?` |  |

### RefundApproval

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `String` | @id @default(cuid()) |
| `refund` | `Refund` | @relation(fields: [refundId], references: [id], onDelete: Cascade) |
| `refundId` | `String` | @unique |
| `approvedBy` | `String?` |  |
| `approvalStatus` | `String` | @default("pending") |
| `approvalNotes` | `String?` |  |
| `approvalReason` | `String?` |  |
| `decidedAt` | `DateTime?` |  |
| `createdAt` | `DateTime` | @default(now()) |
| `updatedAt` | `DateTime` | @updatedAt |

