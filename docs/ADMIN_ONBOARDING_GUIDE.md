# ZyraTech Admin Portal - Comprehensive Onboarding & Usage Guide

**Document Version:** 1.0  
**Last Updated:** November 19, 2026  
**Audience:** All Admin Users (Super Admin, Admin, Editor, Viewer)

---

## Table of Contents

1. [Introduction](#introduction)
2. [System Overview](#system-overview)
3. [Getting Started](#getting-started)
4. [Role-Based Access Control](#role-based-access-control)
5. [Feature Modules by Role](#feature-modules-by-role)
6. [Common Tasks & Workflows](#common-tasks--workflows)
7. [System Actions & Notifications](#system-actions--notifications)
8. [Testing Scenarios](#testing-scenarios)
9. [Troubleshooting](#troubleshooting)
10. [Support & Resources](#support--resources)

---

## Introduction

The ZyraTech Admin Portal is a comprehensive content management and business operations platform designed to streamline workflow across your organization. This guide provides detailed instructions for each admin role, explaining what you can do in the system and what you cannot do based on your assigned role.

### Document Purpose

- **Onboard** new admin team members quickly
- **Clarify** role-based permissions and capabilities
- **Provide** step-by-step usage guides for common tasks
- **Enable** effective testing and system validation
- **Ensure** consistent understanding across departments

---

## System Overview

### What is the ZyraTech Admin Portal?

The Admin Portal is a centralized hub for managing:
- **Content** (Courses, Blog, Jobs, Gallery, Services, etc.)
- **Users & Applications** (Training enrollments, job applications, contact inquiries)
- **Payments & Revenue** (Transaction tracking, invoices, analytics)
- **Communications** (Newsletters, email templates, contact responses)
- **Settings & Configuration** (System settings, payment keys, email config)
- **Analytics** (Website traffic, user journeys, abandoned forms, revenue reports)

### System Architecture

`
┌─────────────────────────────────────────┐
│     ZyraTech Admin Portal               │
│   (Vue/React Frontend)                  │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│   Backend API Server                    │
│   (Role-Based Access Control)           │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│   Databases & External Services         │
│   (Users, Content, Payments, Email)     │
└─────────────────────────────────────────┘
`

---

## Getting Started

### 1. Accessing the Admin Portal

**URL:** Contact your Super Admin for the exact admin portal URL

**Steps:**
1. Open your browser and navigate to the admin portal URL
2. You will be redirected to the **Login Page**
3. Enter your email address and password
4. Click **Login**
5. If required, complete **2-Factor Authentication** using your authenticator app
6. You will land on the **Dashboard** page

### 2. First Login - Important Steps

When you first log in:
- ✅ **Change your temporary password** (if you received one)
- ✅ **Enable 2-Factor Authentication** for account security
- ✅ **Review your profile** and upload your avatar
- ✅ **Familiarize yourself** with the sidebar navigation

**To Change Your Password:**
1. Click on your **Profile Icon** (top right corner)
2. Select **Account Settings**
3. Click **Change Password**
4. Enter your **Current Password**, then your new **Password** (twice)
5. Click **Save**

### 3. Dashboard Overview

The **Dashboard** is your entry point and shows:
- **Quick Stats** (Current users, active courses, pending applications, revenue, etc.)
- **Recent Activity** (Latest submissions, enrollments, payments)
- **System Health** (Alerts, notifications)
- **Your Role & Permissions** (What you can access)

---

## Role-Based Access Control

ZyraTech implements a **4-tier role system** with hierarchical permissions:

### Role Hierarchy

`
SUPER_ADMIN (Full Control)
    ↓
ADMIN (Broad Content & User Management)
    ↓
EDITOR (Content Creation & Editing)
    ↓
VIEWER (Read-Only Access)
`

### Permission Scope Table

| Feature | Super Admin | Admin | Editor | Viewer |
|---------|:-----------:|:-----:|:------:|:------:|
| **View Dashboard** | ✅ | ✅ | ✅ | ✅ |
| **View Settings** | ✅ | ✅ | ❌ | ❌ |
| **Manage Settings** | ✅ | ❌ | ❌ | ❌ |
| **Manage Users** | ✅ | ❌ | ❌ | ❌ |
| **Assign Roles** | ✅ | ❌ | ❌ | ❌ |
| **View Activity Logs** | ✅ | ❌ | ❌ | ❌ |
| **View Analytics** | ✅ | ✅ | ❌ | ❌ |
| **Create/Edit Content** | ✅ | ✅ | ✅ | ❌ |
| **Delete Content** | ✅ | ✅ | ❌ | ❌ |
| **Publish Content** | ✅ | ✅ | ❌ | ❌ |
| **Manage Payments** | ✅ | ✅ | ❌ | ❌ |
| **View Revenue** | ✅ | ❌ | ❌ | ❌ |
| **Refund Payments** | ✅ | ❌ | ❌ | ❌ |
| **View Submissions** | ✅ | ✅ | ❌ | ❌ |
| **Respond to Submissions** | ✅ | ✅ | ❌ | ❌ |

---

## Feature Modules by Role

### 🔐 SUPER ADMIN - Full System Access

**Super Admin Role:** The ultimate administrator with complete system control.

#### What Super Admin CAN Do

**Dashboard & Analytics:**
- View comprehensive dashboard with all metrics
- Access full Analytics section (Website Analytics, User Journeys, Abandoned Forms)
- View revenue reports and financial summaries
- Generate custom reports

**User Management:**
- ✅ Create new admin users
- ✅ Edit user information (name, email, role, department)
- ✅ Delete user accounts
- ✅ Assign/change user roles and permissions
- ✅ View all user activity logs
- ✅ Suspend/activate user accounts
- ✅ View user access history

**Content Management (Full CRUD):**
- Create, edit, publish, and delete:
  - Training Courses
  - Blog Articles
  - Job Postings
  - Gallery Albums and Images
  - About Page sections
  - Service Pages
  - Benefits Pages
  - FAQ
  - Testimonials
  - Partnerships

**Application & Submission Management:**
- ✅ View all training course enrollments
- ✅ View all job applications
- ✅ View contact inquiries
- ✅ Respond to contact inquiries
- ✅ View application submissions
- ✅ Download application attachments

**Payment Management:**
- ✅ View all payments and transactions
- ✅ View payment status (pending, completed, failed, refunded)
- ✅ Process refunds
- ✅ View payment history and analytics
- ✅ Download payment reports
- ✅ View revenue summaries by course/product

**System Configuration:**
- ✅ Edit all system settings (branding, general, SEO, features)
- ✅ Configure payment gateway keys (Stripe, Paystack, Flutterwave)
- ✅ Configure SMTP email settings
- ✅ Manage email templates
- ✅ Configure webhook URLs
- ✅ Enable/disable system features

**Newsletter Management:**
- ✅ Send newsletter campaigns
- ✅ Manage newsletter subscribers
- ✅ Create email templates
- ✅ View subscriber list and analytics

#### What Super Admin CANNOT Do

❌ None - Super Admin has unrestricted access to all features

---

### 👔 ADMIN - Broad Management Access

**Admin Role:** Senior content and operational manager with wide access but no system-level controls.

#### What Admin CAN Do

**Dashboard & Analytics:**
- View dashboard with public metrics
- Access Analytics section (Website Analytics, User Journeys, Abandoned Forms)
- Cannot view revenue data (Super Admin only)

**Content Management (Create/Edit/Publish but NOT Delete):**
- ✅ Create and edit:
  - Training Courses
  - Blog Articles
  - Job Postings
  - Gallery Albums and Images
  - About Page sections
  - Services
  - Benefits
  - FAQ
  - Testimonials
  - Partnerships
- ✅ Publish content (make it live on website)
- ❌ Cannot delete content (Super Admin only)

**Application & Submission Management:**
- ✅ View all training enrollments
- ✅ View all job applications
- ✅ View and respond to contact inquiries
- ✅ View all form submissions
- ✅ Download application attachments

**Payment Management:**
- ✅ View all payments and transactions
- ✅ View payment status and history
- ✅ Download payment reports
- ❌ Cannot process refunds (Super Admin only)
- ❌ Cannot view revenue data (Super Admin only)

**Newsletter Management:**
- ✅ Send newsletter campaigns
- ✅ Manage newsletter subscribers
- ✅ Create/edit email templates
- ✅ View subscriber analytics

**Settings (Limited Access):**
- ✅ View system settings
- ❌ Cannot edit settings (Super Admin only)
- ❌ Cannot configure payment keys (Super Admin only)

#### What Admin CANNOT Do

❌ Manage user accounts or assign roles  
❌ Delete content (can only create, edit, publish)  
❌ View activity logs  
❌ Edit system settings or payment keys  
❌ Process refunds  
❌ View revenue/financial data  
❌ View user management section

---

### ✏️ EDITOR - Content Creation

**Editor Role:** Content creator focused on creating and editing website content.

#### What Editor CAN Do

**Content Management (Create/Edit ONLY - No Publish/Delete):**
- ✅ Create new:
  - Training Courses (draft status)
  - Blog Articles (draft status)
  - Gallery Albums and Images
  - Services
  - Benefits
  - FAQ
  - Testimonials
- ✅ Edit their own or existing content
- ✅ Save as draft
- ❌ Cannot publish content (requires Admin+ approval)
- ❌ Cannot delete content

**Media Management:**
- ✅ Upload images and media
- ✅ Organize gallery albums
- ✅ Manage media library
- ❌ Cannot delete media (Admin+ only)

**Content Viewing:**
- ✅ View all published content
- ✅ View dashboard (read-only)
- ✅ View draft content

#### What Editor CANNOT Do

❌ Publish any content  
❌ Delete any content or media  
❌ Manage users  
❌ View or manage payments  
❌ Access applications or submissions  
❌ Send newsletters  
❌ View analytics  
❌ Access system settings  
❌ Delete job postings (can only create/edit)  
❌ View contact inquiries  

---

### 👁️ VIEWER - Read-Only Access

**Viewer Role:** Content reviewer with read-only access to see what's in the system.

#### What Viewer CAN Do

**Read-Only Access:**
- ✅ View dashboard (metrics only)
- ✅ View all published content:
  - Courses (published only)
  - Blog articles (published only)
  - Job postings
  - Gallery
  - Services
  - Benefits
  - FAQs
  - Testimonials
- ✅ View course enrollments (count only)
- ✅ View job applications (count only)

#### What Viewer CANNOT Do

❌ Create or edit any content  
❌ Delete any content  
❌ Publish content  
❌ Manage users  
❌ View payments  
❌ View submissions  
❌ Send newsletters  
❌ Access settings  
❌ View analytics  
❌ Respond to contact inquiries  
❌ Access any management features  

---

## Feature Modules by Role

### Module 1: Dashboard

**Access:** Super Admin, Admin, Editor, Viewer  
**Purpose:** Central hub showing system overview and quick stats

#### Super Admin Dashboard Includes:
- Total Users, Courses, Revenue, Applications
- Recent activity across all departments
- System alerts and notifications
- Quick access to all modules
- Analytics overview

#### Admin/Editor/Viewer Dashboard Shows:
- Public metrics only
- Recent content activity
- Pending applications (Admin/Editor only)
- No financial data

---

### Module 2: Content Management - Courses

**URL:** /admin/content/courses or /admin/training/courses

**Feature:** Create, manage, and publish training courses

| Feature | Super Admin | Admin | Editor | Viewer |
|---------|:-----------:|:-----:|:------:|:------:|
| View All | ✅ | ✅ | ✅ | ✅ Published Only |
| Create | ✅ | ✅ | ✅ | ❌ |
| Edit | ✅ | ✅ | ✅ | ❌ |
| Publish | ✅ | ✅ | ❌ | ❌ |
| Delete | ✅ | ❌ | ❌ | ❌ |
| View Enrollments | ✅ | ✅ | ❌ | ❌ |

**Common Tasks:**
1. **Creating a Course** (Admin/Editor)
   - Click "+ New Course"
   - Fill in: Title, Description, Level (Beginner/Intermediate/Advanced)
   - Upload course cover image
   - Add course modules/lessons
   - Set price (if paid course)
   - Click "Save as Draft"
   - Submit for approval (Admin will publish)

2. **Publishing a Course** (Admin/Super Admin)
   - Go to Courses → Find draft course
   - Click "Edit"
   - Review all fields
   - Click "Publish"
   - Course now appears on website

3. **Viewing Enrollments** (Admin/Super Admin)
   - Click on a published course
   - View "Enrollments" tab
   - See list of students, enrollment date, completion status

---

### Module 3: Content Management - Blog

**URL:** /admin/content/blog

**Feature:** Publish blog articles and manage content

| Feature | Super Admin | Admin | Editor | Viewer |
|---------|:-----------:|:-----:|:------:|:------:|
| View All | ✅ | ✅ | ✅ | ✅ Published Only |
| Create | ✅ | ✅ | ✅ | ❌ |
| Edit | ✅ | ✅ | ✅ | ❌ |
| Publish | ✅ | ✅ | ❌ | ❌ |
| Delete | ✅ | ❌ | ❌ | ❌ |

**Common Tasks:**
1. **Creating a Blog Article** (Editor/Admin)
   - Click "+ New Article"
   - Enter title, category, and content using HTML editor
   - Upload featured image
   - Add meta description (for SEO)
   - Save as draft
   - Send for approval

2. **Publishing an Article** (Admin/Super Admin)
   - Go to unpublished articles
   - Click edit
   - Set publication date
   - Click "Publish"

---

### Module 4: Applications Management

**URL:** /admin/applications/

**Includes:** Training enrollments, Job applications, Course applications

| Feature | Super Admin | Admin | Editor | Viewer |
|---------|:-----------:|:-----:|:------:|:------:|
| View All | ✅ | ✅ | ❌ | ✅ Count Only |
| Filter/Search | ✅ | ✅ | ❌ | ❌ |
| View Details | ✅ | ✅ | ❌ | ❌ |
| Download Attachments | ✅ | ✅ | ❌ | ❌ |
| Change Status | ✅ | ✅ | ❌ | ❌ |

**Common Tasks:**
1. **Viewing Training Applications** (Admin/Super Admin)
   - Go to Applications → Training Applications
   - See list of applicants with status (Pending, Approved, Rejected)
   - Click applicant to view full details

2. **Approving an Application** (Admin/Super Admin)
   - Open application details
   - Review applicant information
   - Click "Approve" or "Reject"
   - Add approval/rejection message
   - Applicant receives email notification

---

### Module 5: Job Management

**URL:** /admin/jobs

| Feature | Super Admin | Admin | Editor | Viewer |
|---------|:-----------:|:-----:|:------:|:------:|
| View All | ✅ | ✅ | ✅ | ✅ Open Only |
| Create | ✅ | ✅ | ❌ | ❌ |
| Edit | ✅ | ✅ | ❌ | ❌ |
| Delete | ✅ | ❌ | ❌ | ❌ |
| View Applications | ✅ | ✅ | ❌ | ❌ |

**Common Tasks:**
1. **Creating a Job Posting** (Admin/Super Admin)
   - Click "+ New Job"
   - Enter: Title, Department, Description
   - Set: Job Type (Full-time, Part-time, Contract, Internship)
   - Add: Requirements, Responsibilities
   - Set Application Deadline
   - Click "Publish"

2. **Viewing Job Applications** (Admin/Super Admin)
   - Go to Jobs → Select job → "Applications"
   - See all applicants
   - Download resume/attachments
   - Change application status

---

### Module 6: Contact Inquiries & Submissions

**URL:** /admin/contact-inquiries and /admin/submissions

**Feature:** Manage customer messages, inquiries, and form submissions

| Feature | Super Admin | Admin | Editor | Viewer |
|---------|:-----------:|:-----:|:------:|:------:|
| View All | ✅ | ✅ | ❌ | ❌ |
| Filter by Status | ✅ | ✅ | ❌ | ❌ |
| View Details | ✅ | ✅ | ❌ | ❌ |
| Reply/Respond | ✅ | ✅ | ❌ | ❌ |
| Mark as Read | ✅ | ✅ | ❌ | ❌ |

**Status Values:**
- **New** - Just received, not yet read
- **Read** - Viewed by admin
- **Replied** - Response sent to customer
- **Archived** - Resolved or marked complete

**Common Tasks:**
1. **Viewing Contact Inquiries** (Admin/Super Admin)
   - Go to Contact Inquiries
   - See list of all customer messages
   - Filter by status (New, Read, Replied)

2. **Replying to an Inquiry** (Admin/Super Admin)
   - Click on inquiry to open
   - Click "Reply"
   - Type your response message
   - Click "Send"
   - Customer receives email with your reply
   - Status automatically changes to "Replied"

---

### Module 7: Newsletter Management

**URL:** /admin/newsletter

**Feature:** Send newsletters to subscribers and manage subscriber list

| Feature | Super Admin | Admin | Editor | Viewer |
|---------|:-----------:|:-----:|:------:|:------:|
| View Subscribers | ✅ | ✅ | ❌ | ❌ |
| Send Campaign | ✅ | ✅ | ❌ | ❌ |
| Manage Templates | ✅ | ✅ | ❌ | ❌ |
| View Analytics | ✅ | ✅ | ❌ | ❌ |

**Common Tasks:**
1. **Sending a Newsletter** (Admin/Super Admin)
   - Go to Newsletter → Click "Send Newsletter"
   - Enter email subject
   - Write content or select a template
   - Preview email
   - Select recipient group (All, Subscribers, etc.)
   - Click "Send Campaign"
   - Newsletter sent to all recipients

2. **Creating Email Template** (Admin/Super Admin)
   - Go to Newsletter → Templates
   - Click "+ New Template"
   - Enter template name and HTML content
   - Click "Save"
   - Use template when sending campaigns

3. **Viewing Newsletter Analytics** (Admin/Super Admin)
   - Go to Newsletter section
   - View: Total subscribers, open rate, click rate, unsubscribe rate

---

### Module 8: Payment & Revenue Management

**URL:** /admin/payments and /admin/reports

**Feature:** Track payments, manage refunds, view financial data (Super Admin only)

| Feature | Super Admin | Admin | Editor | Viewer |
|---------|:-----------:|:-----:|:------:|:------:|
| View Payments | ✅ | ✅ | ❌ | ❌ |
| View Payment Details | ✅ | ✅ | ❌ | ❌ |
| Process Refund | ✅ | ❌ | ❌ | ❌ |
| View Revenue Data | ✅ | ❌ | ❌ | ❌ |
| Download Reports | ✅ | ✅ | ❌ | ❌ |

**Payment Status Types:**
- **Pending** - Waiting for payment processing
- **Processing** - Currently being processed
- **Completed** - Successfully charged
- **Failed** - Payment failed
- **Refunding** - Refund in progress
- **Refunded** - Money returned to customer
- **Cancelled** - Payment was cancelled

**Common Tasks:**
1. **Viewing Payment History** (Admin/Super Admin)
   - Go to Payments
   - See all transactions with status
   - Click transaction to view details

2. **Processing a Refund** (Super Admin Only)
   - Go to Payments
   - Find completed payment
   - Click "More Options" → "Process Refund"
   - Enter refund amount
   - Confirm and click "Process"
   - Customer receives refund to original payment method

3. **Viewing Revenue Reports** (Super Admin Only)
   - Go to Reports → Revenue
   - View total revenue by period, by course/product
   - Download financial reports

---

### Module 9: User Management

**URL:** /admin/users

**Feature:** Create, edit, and manage admin user accounts (Super Admin Only)

| Feature | Super Admin | Admin | Editor | Viewer |
|---------|:-----------:|:-----:|:------:|:------:|
| View All Users | ✅ | ❌ | ❌ | ❌ |
| Create User | ✅ | ❌ | ❌ | ❌ |
| Edit User | ✅ | ❌ | ❌ | ❌ |
| Delete User | ✅ | ❌ | ❌ | ❌ |
| Assign Roles | ✅ | ❌ | ❌ | ❌ |
| View Activity Logs | ✅ | ❌ | ❌ | ❌ |
| Suspend User | ✅ | ❌ | ❌ | ❌ |

**Common Tasks:**
1. **Creating a New Admin User** (Super Admin Only)
   - Go to Users → Click "+ New User"
   - Enter: Email, Name, Department
   - Assign Role (Super Admin, Admin, Editor, Viewer)
   - Click "Create"
   - User receives invitation email with login link
   - User creates own password on first login

2. **Changing User Role** (Super Admin Only)
   - Go to Users
   - Click on user to edit
   - Change Role dropdown
   - Click "Save"
   - User's permissions update immediately

3. **Viewing User Activity** (Super Admin Only)
   - Go to Activity Logs
   - Filter by user
   - See all actions: login time, pages viewed, content created/edited

---

### Module 10: System Settings

**URL:** /admin/settings

**Feature:** Configure system-wide settings (Super Admin Only)

| Feature | Super Admin | Admin | Editor | Viewer |
|---------|:-----------:|:-----:|:------:|:------:|
| View Settings | ✅ | ✅ | ❌ | ❌ |
| Edit Settings | ✅ | ❌ | ❌ | ❌ |
| Edit Payment Keys | ✅ | ❌ | ❌ | ❌ |
| Configure Email | ✅ | ❌ | ❌ | ❌ |

**Settings Categories:**

1. **General Settings**
   - Site name, tagline, contact email
   - Public phone number, address
   - Social media links

2. **Payment Settings** (Super Admin Only)
   - Stripe API keys
   - Paystack API keys
   - Flutterwave API keys
   - Payment gateway selection

3. **Email Configuration** (Super Admin Only)
   - SMTP server settings
   - Email sender address
   - Email templates configuration

4. **SEO Settings** (Super Admin Only)
   - Meta descriptions
   - Keywords
   - Open Graph tags

---

### Module 11: Analytics

**URL:** /admin/analytics

**Feature:** View website analytics and user behavior (Super Admin & Admin)

| Feature | Super Admin | Admin | Editor | Viewer |
|---------|:-----------:|:-----:|:------:|:------:|
| Website Analytics | ✅ | ✅ | ❌ | ❌ |
| User Journeys | ✅ | ✅ | ❌ | ❌ |
| Abandoned Forms | ✅ | ✅ | ❌ | ❌ |

**Common Metrics:**
- Total page views, unique visitors
- Top pages, bounce rate
- Traffic sources (direct, search, referral)
- User device types (mobile, desktop)
- Geographic location of users

---

## Common Tasks & Workflows

### Workflow 1: Publishing a Blog Article

**Participants:** Editor (creates), Admin/Super Admin (publishes)

**Steps:**
`
EDITOR ACTIONS:
1. Login to admin portal
2. Go to Content → Blog
3. Click "+ New Article"
4. Fill in:
   - Title: "How to Get Started with ZyraTech"
   - Category: "Training"
   - Content: [Write article using HTML editor]
   - Featured Image: [Upload image]
   - Meta Description: "Learn the basics..."
5. Click "Save as Draft"
6. Notify Admin to review

ADMIN ACTIONS:
1. Go to Content → Blog
2. Find the draft article
3. Click to review
4. Click "Edit"
5. If satisfied, click "Publish"
6. Article now live on website
`

---

### Workflow 2: Handling a Course Application

**Participants:** Admin/Super Admin

**Steps:**
`
1. Login to admin portal
2. Go to Applications → Training
3. See new applications in "Pending" status
4. Click on applicant name to view full details
   - Name, email, phone
   - Selected course
   - Attached documents
   - Application date/time
5. Review application
6. Click "Approve" to accept OR "Reject" to decline
7. Add message: "Welcome! Your course starts on..."
8. Click "Send"
9. Applicant receives email notification
10. If approved, applicant can access course immediately
`

---

### Workflow 3: Responding to Customer Inquiry

**Participants:** Admin/Super Admin

**Steps:**
`
1. Go to Contact Inquiries
2. Filter by "Status: New" to see unread messages
3. Click on inquiry to open
4. Read customer message
5. Click "Reply"
6. Type response message
7. Click "Send Reply"
8. Customer receives email with your response
9. Status automatically changes from "New" → "Replied"
`

---

### Workflow 4: Sending Newsletter Campaign

**Participants:** Admin/Super Admin

**Steps:**
`
1. Go to Newsletter
2. Click "Send Newsletter" button
3. Fill in email details:
   - Subject: "November 2026 Newsletter"
   - From Name: "ZyraTech Team"
4. Choose content:
   - Option A: Write new content in editor
   - Option B: Select saved template
5. Preview email
6. Select recipients: "All Subscribers"
7. Schedule send time (now or later)
8. Click "Send Campaign"
9. Monitor open/click rates in Newsletter Analytics
`

---

### Workflow 5: Creating and Publishing a Job Posting

**Participants:** Admin/Super Admin

**Steps:**
`
1. Go to Jobs
2. Click "+ New Job"
3. Fill in details:
   - Title: "Junior Web Developer"
   - Department: "Technology"
   - Job Type: "Full-time"
   - Description: [Add job responsibilities]
   - Requirements: [Add required skills]
   - Application Deadline: [Set date]
   - Salary Range (optional)
4. Click "Save"
5. Click "Publish"
6. Job now appears on careers page
7. Monitor applications in Applications → Jobs
`

---

---

## System Actions & Notifications

**CRITICAL INFORMATION:** Every action taken in the admin portal triggers automatic email notifications to relevant stakeholders. This section documents exactly who gets notified when and what they receive.

### Notification Architecture

The system uses **AWS SES (Simple Email Service)** to send transactional and bulk emails. When an action is performed:

1. **Action is triggered** in the admin panel
2. **Backend processes the action** with role-based authorization
3. **Email templates are rendered** with action-specific data
4. **Emails are queued** in AWS SES
5. **Recipients receive notifications** within 1-5 minutes

---

### Training Course Actions & Notifications

#### Action 1: User Submits Training Course Application

**Who Takes Action:** Student/User (from public website)  
**Where:** Training course enrollment form  
**Role Permission:** Public (no login required)

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **Student** | Application confirmation with reference ID | Immediately |
| **Training Team (Admin)** | New application notification with applicant details | Immediately |
| **Training Manager** | Pending application alert (dashboard notification) | Immediately |

**Email Details:**
- **To Student:** "Thank you for applying to [Course Name]. Your application ID is [ID]. We will review and get back to you within 2-3 business days."
- **To Training Team:** "[Student Name] has applied for [Course Name]. Please review application and approve/reject."

---

#### Action 2: Admin Approves Course Application

**Who Takes Action:** Admin/Super Admin  
**Where:** Applications → Training Applications → Click applicant → Click "Approve"  
**Role Permission:** Admin, Super Admin

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **Student** | Application approved! Course access details | Immediately |
| **Training Team** | Enrollment confirmation for internal tracking | Immediately |
| **Finance Team** (if paid course) | Invoice/payment details | Immediately |

**Email Details:**
- **To Student:** "Congratulations! Your application for [Course Name] has been approved. Your course starts on [Date]. Login to access: [course link]. Questions? Reply to this email."
- **To Training Team:** "[Student Name] approved for [Course Name]. Enrollment ID: [ID]. Status changed from Pending → Active."

---

#### Action 3: Admin Rejects Course Application

**Who Takes Action:** Admin/Super Admin  
**Where:** Applications → Training Applications → Click applicant → Click "Reject"  
**Role Permission:** Admin, Super Admin

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **Student** | Application rejected with reason | Immediately |
| **Training Team** | Rejection confirmation for tracking | Immediately |

**Email Details:**
- **To Student:** "Thank you for your application to [Course Name]. We regret to inform you that your application was not approved at this time. Reason: [Admin's message]. Feel free to reapply in [X months]."

---

### Job Application Actions & Notifications

#### Action 4: User Submits Job Application

**Who Takes Action:** Job Applicant (from public website)  
**Where:** Job posting page → Click "Apply Now"  
**Role Permission:** Public (no login required)

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **Applicant** | Application confirmation with reference ID | Immediately |
| **HR Team (Admin)** | New job application alert with resume attachment | Immediately |
| **Hiring Manager** | Application received notification | Immediately |

**Email Details:**
- **To Applicant:** "We received your application for [Job Title]. Your reference number is [ID]. We will review and contact you within 1 week."
- **To HR Team:** "New application received for [Job Title] from [Applicant Name]. Download resume: [link]. Application ID: [ID]."

---

#### Action 5: Admin Changes Job Application Status

**Who Takes Action:** Admin/Super Admin  
**Where:** Applications → Job Applications → Select status (Shortlisted, Interview, Offered, Rejected)  
**Role Permission:** Admin, Super Admin

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **Applicant** | Status update with next steps | Immediately |
| **HR Team** | Status change confirmation | Immediately |

**Email Details:**
- **To Applicant (if Shortlisted):** "Congratulations! Your application for [Job Title] has been shortlisted. Next steps: [Details]. Interview date: [Date]."
- **To Applicant (if Rejected):** "Thank you for applying to [Job Title]. We appreciate your interest but have decided to move forward with other candidates."
- **To HR Team:** "Job application status updated. [Applicant Name] - [Job Title] → [New Status]."

---

### Contact Inquiry Actions & Notifications

#### Action 6: Customer Submits Contact Form

**Who Takes Action:** Visitor (from public website)  
**Where:** Contact Us page → Submit form  
**Role Permission:** Public (no login required)

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **Customer** | Contact form received confirmation | Immediately |
| **Support Team (Admin)** | New inquiry alert with customer details | Immediately |
| **Department Lead** | Inquiry routed to relevant department | Immediately |

**Email Details:**
- **To Customer:** "We received your message: '[Subject]'. We will get back to you within 24 hours. Reference: [ID]."
- **To Support Team:** "New inquiry from [Customer Name] ([Email]). Subject: [Subject]. Message: [Full text]. Please respond ASAP."

---

#### Action 7: Admin Replies to Contact Inquiry

**Who Takes Action:** Admin/Super Admin  
**Where:** Contact Inquiries → Select inquiry → Click "Reply"  
**Role Permission:** Admin, Super Admin

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **Customer** | Admin's response message | Immediately |
| **Support Team** | Reply confirmation for tracking | Immediately |

**Email Details:**
- **To Customer:** "[Admin Name] replied to your inquiry '[Subject]':\n\n[Admin's response message]\n\nIf you have more questions, reply to this email."
- **Status Change:** Inquiry automatically marked as "Replied"

---

### Newsletter Actions & Notifications

#### Action 8: User Subscribes to Newsletter

**Who Takes Action:** Visitor (from public website)  
**Where:** Website footer, blog, or landing pages  
**Role Permission:** Public (no login required)

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **Subscriber** | Subscription confirmation (may include double opt-in link) | Immediately |
| **Newsletter Team (Admin)** | New subscriber alert | Within 1 hour |

**Email Details:**
- **To Subscriber:** "Thank you for subscribing to our newsletter! You'll now receive our latest updates, tips, and exclusive offers. Manage your preferences: [link]"
- **To Newsletter Team:** "New newsletter subscriber: [Email]. Total subscribers: [Count]."

---

#### Action 9: Admin Sends Newsletter Campaign

**Who Takes Action:** Admin/Super Admin  
**Where:** Newsletter → Click "Send Newsletter"  
**Role Permission:** Admin, Super Admin

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **All Subscribers** | Newsletter content (subject, body, CTA links) | Scheduled time (or immediately) |
| **Newsletter Team** | Campaign sent confirmation with analytics | Immediately after send |

**Email Details:**
- **To Subscribers:** "[Newsletter Subject] - [Content with images/links] - Unsubscribe: [link]"
- **To Newsletter Team:** "Campaign sent to [X] subscribers. Subject: '[Subject]'. Open rate: [%]. Click rate: [%]."

---

### Payment Actions & Notifications

#### Action 10: Payment Transaction Completed

**Who Takes Action:** Customer (via payment gateway)  
**Where:** Checkout page → Complete payment  
**Role Permission:** Public (customer)

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **Customer** | Payment receipt with invoice details | Immediately |
| **Finance Team (Admin)** | Payment confirmation for accounting | Immediately |
| **Course/Service Team** | Revenue notification | Within 5 minutes |

**Email Details:**
- **To Customer:** "Payment Successful!\n\nAmount: [Amount]\nTransaction ID: [ID]\nCourse/Product: [Name]\nInvoice: [PDF link]\n\nAccess your purchase: [link]"
- **To Finance Team:** "Payment received: [Amount] from [Customer Name]. Transaction ID: [ID]. Status: Completed. Invoice generated: [link]."

---

#### Action 11: Admin Processes Refund (Super Admin Only)

**Who Takes Action:** Super Admin  
**Where:** Payments → Click on transaction → Click "Process Refund"  
**Role Permission:** Super Admin only

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **Customer** | Refund initiated notification | Immediately |
| **Finance Team** | Refund confirmation for accounting | Immediately |
| **Super Admin** | Refund processing confirmation | Immediately |

**Email Details:**
- **To Customer:** "Your refund has been processed!\n\nRefund Amount: [Amount]\nOriginal Transaction: [ID]\nRefund Status: Processing\nExpected in account: 3-5 business days"
- **To Finance Team:** "Refund processed: [Amount] to [Customer Name]. Original transaction: [ID]. Refund ID: [ID]. Status: Processing."

---

### User Management Actions & Notifications (Super Admin)

#### Action 12: Super Admin Creates New Admin User

**Who Takes Action:** Super Admin  
**Where:** Users → Click "+ New User"  
**Role Permission:** Super Admin only

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **New Admin User** | Invitation email with login link and temp password | Immediately |
| **Super Admin** | User creation confirmation | Immediately |
| **IT/Security Team** | New user onboarding alert | Immediately |

**Email Details:**
- **To New User:** "Welcome to ZyraTech Admin Portal!\n\nYour account has been created.\nRole: [Role]\nDepartment: [Department]\n\nSet your password: [link]\n\nFirst login instructions: [guide link]"
- **To Super Admin:** "New admin user created: [Name] ([Email]). Role: [Role]. Activation link sent to email."

---

#### Action 13: Super Admin Changes User Role

**Who Takes Action:** Super Admin  
**Where:** Users → Select user → Change Role → Save  
**Role Permission:** Super Admin only

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **User** | Role change notification with new permissions | Immediately |
| **Super Admin** | Role change confirmation for audit | Immediately |
| **Security Team** | Permission change alert | Immediately |

**Email Details:**
- **To User:** "Your role in ZyraTech Admin Portal has been updated.\n\nPrevious Role: [Old Role]\nNew Role: [New Role]\n\nYour permissions have changed. New accessible features: [list]. Questions? Contact: [support email]"
- **Status:** Activity logged in audit trail

---

### Content Publishing Actions & Notifications

#### Action 14: Editor Creates Draft Course/Blog

**Who Takes Action:** Editor  
**Where:** Content → Courses/Blog → Click "+ New"  
**Role Permission:** Editor, Admin, Super Admin

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **Content Manager (Admin)** | Draft notification for review | Within 1 hour |
| **Editor** | Save confirmation (in-app only, no email) | Immediately |

**Email Details:**
- **To Content Manager:** "[Editor Name] created a draft [Content Type]: '[Title]'. Review and approve for publishing: [link]. Awaiting your action."

---

#### Action 15: Admin Publishes Content

**Who Takes Action:** Admin/Super Admin  
**Where:** Content section → Find draft → Click "Publish"  
**Role Permission:** Admin, Super Admin

**Stakeholders Notified:**

| Recipient | Email Content | When Sent |
|-----------|---------------|-----------|
| **Editor** | Content published notification | Immediately |
| **Marketing Team** | New content alert (for promotion) | Within 1 hour |
| **Subscribers (if applicable)** | New course/blog notification | Within 1 hour |

**Email Details:**
- **To Editor:** "Your content has been published! '[Title]' is now live on the website: [link]. View analytics: [link]"
- **To Marketing Team:** "New [content type] published: '[Title]'. Promote on social media: [details]"
- **To Subscribers:** "Check out our new [content type]: '[Title]' - [description link]"

---

### System Notifications Summary Table

**Quick Reference: Who Gets Notified When**

| Action | Triggered By | Primary Recipients | Secondary Recipients |
|--------|--------------|-------------------|----------------------|
| Course Application Submit | Student | Student + Training Team | Finance (if paid) |
| Course Approval | Admin | Student + Training Team | Finance |
| Job Application Submit | Applicant | Applicant + HR Team | Hiring Manager |
| Job Status Change | Admin | Applicant + HR Team | — |
| Contact Form Submit | Customer | Customer + Support Team | Department Lead |
| Contact Reply | Admin | Customer + Support Team | — |
| Newsletter Subscribe | Subscriber | Subscriber + Newsletter Team | — |
| Newsletter Send | Admin | All Subscribers | Newsletter Team |
| Payment Completed | Customer | Customer + Finance Team | Course Team |
| Refund Process | Super Admin | Customer + Finance Team | Super Admin |
| New Admin User | Super Admin | New User + Super Admin | IT/Security |
| Role Change | Super Admin | User + Super Admin | Security Team |
| Draft Created | Editor | Content Manager | — |
| Content Published | Admin | Editor + Marketing + Subscribers | — |

---

### Email Delivery & Troubleshooting

**Typical Email Delivery Times:**
- ✅ Transactional (instant): 0-2 minutes (applications, payments, replies)
- ✅ Bulk (campaigns): 2-5 minutes (newsletters, notifications)
- ⏱️ Scheduled: Delivered at specified time

**If Recipients Don't Receive Emails:**
1. Check spam/junk folder (often first place emails go)
2. Verify email addresses are correct in user profiles
3. Super Admin: Check SMTP settings in Settings → Email Configuration
4. Check email gateway logs for bounced/failed sends
5. Verify recipient has not unsubscribed (for newsletters)
6. Contact backend team to check AWS SES delivery logs

**Email Preferences:**
- Users can manage their email preferences (Settings → Email Preferences)
- Unsubscribe links available in all marketing/newsletter emails
- Transactional emails (confirmations, passwords) cannot be unsubscribed

---

### Important Notes for Admin Team

**Remember:**
1. **Every action is logged** - All notifications are tracked for compliance and auditing
2. **Email addresses matter** - Ensure all user profiles have correct email addresses
3. **Bulk operations** - When sending newsletters or bulk actions, double-check recipients
4. **Response times** - Customers expect responses within 24 hours (set team expectations)
5. **Communication** - Some customers receive multiple emails; this is normal and expected
6. **Archives** - All sent emails are archived in the system for compliance

---
## Testing Scenarios

Use these scenarios to test and validate the system. Test users have been created for each role.

### Test Account Credentials

| Role | Email | Initial Password | Notes |
|------|-------|-----------------|-------|
| Super Admin | superadmin@zyratech.test | (Set on first login) | Full system access |
| Admin | admin@zyratech.test | (Set on first login) | Content & user management |
| Editor | editor@zyratech.test | (Set on first login) | Content creation only |
| Viewer | viewer@zyratech.test | (Set on first login) | Read-only access |

**First Time Login:**
1. Use credentials above
2. System will prompt to change password
3. Create your own secure password
4. Set up 2-Factor Authentication
5. You're ready to test!

---

### Test Scenario 1: Blog Publishing Workflow

**Objective:** Test the complete blog article publishing process with role restrictions

**Setup:**
- Login as EDITOR
- Create a test blog article

**Test Steps:**
`
1. As EDITOR:
   ✓ Navigate to Content → Blog
   ✓ Click "+ New Article"
   ✓ Fill in:
     - Title: "Test Article - Nov 2026"
     - Category: "Technology"
     - Content: "This is test content"
     - Upload featured image
   ✓ Click "Save as Draft"
   ✓ Verify article saved in draft status
   ✓ Attempt to click "Publish" button
   ✓ Verify button is DISABLED or shows "Insufficient Permissions"

2. As ADMIN (or SUPER ADMIN):
   ✓ Navigate to Content → Blog
   ✓ Find the draft article from Editor
   ✓ Click article to view
   ✓ Click "Edit"
   ✓ Click "Publish"
   ✓ Verify article status changes to "Published"
   ✓ Verify article appears on public website

3. As VIEWER:
   ✓ Navigate to Content → Blog
   ✓ Verify you can VIEW the published article
   ✓ Verify you CANNOT see edit/delete/publish buttons
   ✓ Verify you CANNOT create new articles
`

**Expected Results:**
- ✅ Editor can create but not publish
- ✅ Admin can publish
- ✅ Viewer can read published content only
- ✅ Viewer cannot create/edit/delete

---

### Test Scenario 2: Payment & Refund Processing

**Objective:** Test payment viewing and refund capabilities by role

**Setup:**
- Have at least one completed payment in the system
- Login as different roles

**Test Steps:**
`
1. As VIEWER:
   ✓ Try to navigate to /admin/payments
   ✓ Verify access denied or payments not visible

2. As EDITOR:
   ✓ Try to navigate to /admin/payments
   ✓ Verify access denied or payments not visible

3. As ADMIN:
   ✓ Navigate to Payments
   ✓ View payment list
   ✓ Click on a completed payment
   ✓ Click "Refund" button
   ✓ Verify button is DISABLED (show "Refund capability not available")
   ✓ Cannot process refund

4. As SUPER ADMIN:
   ✓ Navigate to Payments
   ✓ View payment list
   ✓ Click on a completed payment
   ✓ Click "Refund" button
   ✓ Verify button is ENABLED
   ✓ Enter refund amount
   ✓ Click "Process"
   ✓ Verify refund processes successfully
`

**Expected Results:**
- ✅ Only Super Admin can process refunds
- ✅ Admin can view but not refund
- ✅ Editor/Viewer cannot access payments

---

### Test Scenario 3: User Management & Role Assignment

**Objective:** Test user creation and role assignment (Super Admin only)

**Setup:**
- Login as Super Admin

**Test Steps:**
`
1. As SUPER ADMIN:
   ✓ Navigate to Users
   ✓ Click "+ New User"
   ✓ Fill in test user:
     - Email: testuser@zyratech.test
     - First Name: Test
     - Last Name: User
     - Department: Content
     - Role: Editor
   ✓ Click "Create"
   ✓ Verify invitation email sent (check email or logs)
   ✓ Find created user in users list
   ✓ Click to edit user
   ✓ Change role to "Admin"
   ✓ Click "Save"
   ✓ User role updated immediately

2. As OTHER ROLES (Admin, Editor, Viewer):
   ✓ Try to navigate to /admin/users
   ✓ Verify access denied or Users section not in sidebar
`

**Expected Results:**
- ✅ Only Super Admin can create/manage users
- ✅ Other roles have no access to user management

---

### Test Scenario 4: Content Viewing Permissions

**Objective:** Test role-based content viewing

**Preconditions:**
- Published course exists
- Draft course exists

**Test Steps:**
`
1. As EDITOR:
   ✓ Navigate to Content → Courses
   ✓ Verify you see BOTH published and draft courses
   ✓ Click on a course
   ✓ Verify you can edit it
   ✓ Verify "Publish" button is DISABLED

2. As VIEWER:
   ✓ Navigate to Content → Courses
   ✓ Verify you see ONLY published courses
   ✓ Draft courses are NOT visible
   ✓ Click on published course
   ✓ Verify no edit/delete/publish buttons visible
   ✓ Verify read-only mode

3. As ADMIN:
   ✓ Navigate to Content → Courses
   ✓ Verify you see all courses (draft + published)
   ✓ Click on draft course
   ✓ Verify you CAN click "Publish"
   ✓ Verify you CANNOT delete
`

**Expected Results:**
- ✅ Viewer sees published content only
- ✅ Editor sees all content but cannot publish
- ✅ Admin can publish but not delete

---

### Test Scenario 5: Contact Inquiry Response Workflow

**Objective:** Test inquiry handling and response permissions

**Setup:**
- Simulate customer sending contact inquiry (or create manually)

**Test Steps:**
`
1. As VIEWER or EDITOR:
   ✓ Try to navigate to /admin/contact-inquiries
   ✓ Verify access denied

2. As ADMIN:
   ✓ Navigate to Contact Inquiries
   ✓ See list of inquiries
   ✓ Filter by Status: "New"
   ✓ Click on an inquiry
   ✓ Read customer message
   ✓ Click "Reply"
   ✓ Type response message
   ✓ Click "Send Reply"
   ✓ Verify inquiry status changes to "Replied"
   ✓ Verify customer receives email

3. As SUPER ADMIN:
   ✓ Same as Admin - should work identically
`

**Expected Results:**
- ✅ Only Admin+ can view/respond to inquiries
- ✅ Response emails sent successfully
- ✅ Status updates correctly

---

### Test Scenario 6: Newsletter Sending

**Objective:** Test newsletter campaign sending

**Setup:**
- At least 5 newsletter subscribers exist

**Test Steps:**
`
1. As EDITOR:
   ✓ Try to navigate to /admin/newsletter
   ✓ Verify access denied

2. As ADMIN:
   ✓ Navigate to Newsletter
   ✓ Click "Send Newsletter"
   ✓ Enter subject: "Test Newsletter"
   ✓ Enter content: "This is a test message"
   ✓ Select recipients: "All Subscribers"
   ✓ Click "Send Campaign"
   ✓ Verify success message
   ✓ Check email inbox of subscribers (should receive email)
   ✓ View Newsletter Analytics
   ✓ Verify campaign appears in history with open/click rates

3. As SUPER ADMIN:
   ✓ Same workflow as Admin
   ✓ Additionally verify you can view revenue reports
`

**Expected Results:**
- ✅ Only Admin+ can send newsletters
- ✅ All subscribers receive email
- ✅ Campaign analytics tracked

---

### Test Scenario 7: Gallery & Media Management

**Objective:** Test media upload and deletion permissions

**Test Steps:**
`
1. As EDITOR:
   ✓ Navigate to Gallery
   ✓ Click "+ New Album"
   ✓ Enter album name: "Test Album"
   ✓ Upload test image
   ✓ Click "Save"
   ✓ Album created successfully
   ✓ Try to delete image
   ✓ Verify delete button DISABLED or shows "Insufficient Permissions"

2. As ADMIN:
   ✓ Navigate to Gallery
   ✓ Find album created by Editor
   ✓ Click to open
   ✓ Verify you CAN delete images
   ✓ Click delete on an image
   ✓ Confirm deletion
   ✓ Image removed

3. As SUPER ADMIN:
   ✓ Same capabilities as Admin
   ✓ Can create, upload, and delete
`

**Expected Results:**
- ✅ Editor can upload but not delete
- ✅ Admin+ can delete
- ✅ Viewer cannot upload or delete

---

### Test Scenario 8: Dashboard & Analytics Access

**Objective:** Test analytics section visibility by role

**Test Steps:**
`
1. As VIEWER:
   ✓ View Dashboard
   ✓ Verify you see basic stats (read-only)
   ✓ Try to navigate to /admin/analytics
   ✓ Verify access denied

2. As EDITOR:
   ✓ View Dashboard
   ✓ Try to navigate to /admin/analytics
   ✓ Verify access denied

3. As ADMIN:
   ✓ View Dashboard
   ✓ Navigate to Analytics section
   ✓ Access: Website Analytics
   ✓ Access: User Journeys
   ✓ Access: Abandoned Forms
   ✓ Verify you CANNOT see revenue reports

4. As SUPER ADMIN:
   ✓ Access all analytics sections
   ✓ Access Revenue Reports (Admin cannot)
   ✓ Verify all data visible
`

**Expected Results:**
- ✅ Only Admin+ can view analytics
- ✅ Only Super Admin can see revenue
- ✅ Viewer/Editor have no analytics access

---

## Troubleshooting

### Common Issues & Solutions

#### Issue 1: "Access Denied" or "Insufficient Permissions"

**Possible Causes:**
1. Your role doesn't have permission for this feature
2. You're trying to edit/delete content you don't own (for Editors)
3. Feature is not available in your role tier

**Solutions:**
- Check your role in your profile (Profile → Account Settings)
- Refer to the Feature Modules section above to see what your role can do
- Request Super Admin to change your role if needed
- Contact Support if you believe this is an error

---

#### Issue 2: "Cannot Publish Content"

**Possible Causes:**
1. You are an Editor (Editors cannot publish)
2. Content is missing required fields (title, description, image)
3. Content status is already published

**Solutions:**
- As Editor: Ask an Admin to review and publish
- Check all required fields are filled
- Verify content isn't already live

---

#### Issue 3: Draft Content Not Visible

**Possible Causes:**
1. You are a Viewer (Viewers only see published content)
2. Content hasn't been saved as draft yet
3. You're looking in the wrong section

**Solutions:**
- Switch to Admin/Editor role to see drafts
- Go to Content section and check status filter
- Use search to find content by title

---

#### Issue 4: Email Notifications Not Received

**Possible Causes:**
1. Email configuration not set up (Super Admin only)
2. SMTP keys incorrect
3. Email went to spam folder
4. Recipient email address is incorrect

**Solutions:**
- Check spam/junk folder
- Super Admin: Verify SMTP settings in Settings
- Verify recipient email address in user profile
- Check activity logs for errors

---

#### Issue 5: Payment Refund Failed

**Possible Causes:**
1. Payment is still pending (not completed)
2. Refund amount exceeds original payment
3. Payment already refunded
4. Payment gateway connection issue

**Solutions:**
- Only refund completed payments
- Ensure refund amount ≤ original amount
- Contact payment gateway support for connection issues
- Check if payment already refunded

---

#### Issue 6: Cannot Delete Content

**Possible Causes:**
1. Your role is Editor or Viewer (cannot delete)
2. Content is currently in use (published/referenced)
3. System protection prevents deletion

**Solutions:**
- Only Admin+ can delete content
- Unpublish content before deleting
- Request Super Admin to delete if needed

---

#### Issue 7: Login Page Shows "Invalid Credentials"

**Possible Causes:**
1. Email address incorrect
2. Password incorrect
3. Account suspended or deleted
4. 2FA code expired

**Solutions:**
- Verify correct email address
- Check caps lock is off
- Use "Forgot Password" to reset
- Contact Super Admin if account suspended
- 2FA codes expire in 30 seconds - regenerate new code

---

### Support Resources

**For Technical Issues:**
- Check browser console (F12 → Console tab) for error messages
- Clear browser cache (Ctrl+Shift+Delete)
- Try different browser (Firefox, Chrome, Safari)
- Disable browser extensions temporarily
- Check your internet connection

**For Account Issues:**
- Contact your Super Admin
- They can reset passwords, change roles, reactivate accounts

**For Feature Questions:**
- Refer to the Feature Modules section in this guide
- Check Sample Tasks section for step-by-step instructions

---

## Support & Resources

### Getting Help

**For Password Reset:**
1. Go to login page
2. Click "Forgot Password?"
3. Enter your email
4. Check email for reset link
5. Click link and create new password

**For Account Access Issues:**
- Contact: Your Super Admin or IT Support

**For Feature Questions:**
- Refer to Feature Modules section
- Follow step-by-step workflows
- Review test scenarios for examples

**For Bug Reports:**
- Document steps to reproduce
- Include screenshot if possible
- Describe expected vs actual behavior
- Send to your Super Admin or support team

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl+S | Save (in forms) |
| Ctrl+Shift+L | Logout |
| Ctrl+/ | Open search |
| Esc | Close modals/dropdowns |
| Tab | Navigate form fields |

### Browser Compatibility

**Fully Supported:**
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

**Recommended Setup:**
- Modern browser (updated within last 3 months)
- JavaScript enabled
- Cookies enabled
- Resolution: 1024x768 or higher

---

## Appendix: Quick Reference

### Permission Quick Lookup

**Want to PUBLISH content?**
- ✅ Super Admin or Admin role required
- ❌ Editors cannot publish

**Want to DELETE content?**
- ✅ Super Admin or Admin role required (for most content)
- ❌ Editors and Viewers cannot delete

**Want to MANAGE USERS?**
- ✅ Super Admin role required
- ❌ All other roles cannot manage users

**Want to PROCESS REFUNDS?**
- ✅ Super Admin role required
- ❌ Even Admins cannot process refunds

**Want to VIEW REVENUE?**
- ✅ Super Admin role required
- ❌ All other roles cannot view financial data

**Want to SEND NEWSLETTER?**
- ✅ Admin or Super Admin required
- ❌ Editors and Viewers cannot send

**Want to RESPOND TO INQUIRIES?**
- ✅ Admin or Super Admin required
- ❌ Editors and Viewers cannot respond

---

### Quick Links (Replace with actual URLs)

| Function | Link |
|----------|------|
| Dashboard | /admin/dashboard |
| Blog Management | /admin/content/blog |
| Courses | /admin/content/courses |
| Job Postings | /admin/jobs |
| Applications | /admin/applications |
| Payments | /admin/payments |
| Contact Inquiries | /admin/contact-inquiries |
| Newsletter | /admin/newsletter |
| Users | /admin/users |
| Settings | /admin/settings |
| Analytics | /admin/analytics |
| Profile | /admin/profile |

---

### Contact Information

**For onboarding questions:** [Your Email]  
**For technical support:** [IT Support Email]  
**For billing/payments:** [Finance Email]  
**For content approval:** [Content Lead Email]

---

## Document Change Log

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Nov 19, 2026 | Initial onboarding guide created with all 4 roles, features, workflows, and testing scenarios |

---

**Document Prepared For:** ZyraTech Admin Team  
**Effective Date:** November 19, 2026  
**Next Review Date:** February 19, 2027

*This guide should be reviewed and updated every quarter or when significant features change.*


