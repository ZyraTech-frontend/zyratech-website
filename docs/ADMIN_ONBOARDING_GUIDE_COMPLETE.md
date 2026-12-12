# ZyraTech Admin Portal - Comprehensive Onboarding & Usage Guide

**Document Version:** 2.0  
**Last Updated:** November 20, 2026  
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

---

## System Actions & Notifications

**?? CRITICAL:** Every action taken in the admin portal triggers automatic email notifications to relevant stakeholders. Understanding these flows is essential for your role.

### How Notifications Work

1. **Action Triggered** ? Admin or user performs action (apply for course, submit application, etc.)
2. **Backend Processing** ? System validates and records the action
3. **Email Generation** ? System creates personalized emails using templates
4. **AWS SES Queue** ? Emails sent through AWS Simple Email Service
5. **Delivery** ? Recipients receive email within 1-5 minutes

---

### Training Course Actions & Notifications

#### ? When Student Enrolls in Course

**Action:** Student submits training course application from public website

**Who Gets Notified:**
- ?? **Student** ? Receives: "Thank you for applying to [Course Name]. Application ID: [ID]. We'll review within 2-3 business days."
- ?? **Training Team (Admin)** ? Receives: "[Student Name] applied for [Course Name]. Please review: [link]"
- ?? **Dashboard Alert** ? Pending applications counter increases

---

#### ? When Admin Approves Enrollment

**Action:** Admin approves student's course application

**Who Gets Notified:**
- ?? **Student** ? Receives: "Congratulations! Your application for [Course Name] approved. Your course starts [Date]. Access here: [link]"
- ?? **Training Team** ? Receives: "[Student Name] approved for [Course Name]. Enrollment active."
- ?? **Finance Team** ? Receives: "Payment received for [Course Name]. Amount: [Amount]. Enrollment ID: [ID]"
- ?? **Dashboard Alert** ? Course enrollment count updates

---

#### ? When Admin Rejects Enrollment

**Action:** Admin rejects student's course application

**Who Gets Notified:**
- ?? **Student** ? Receives: "Your application for [Course Name] was not approved. Reason: [Message]. Feel free to reapply."
- ?? **Training Team** ? Receives: "[Student Name] rejected for [Course Name]. Reason: [Message]"

---

### Job Application Actions & Notifications

#### ? When Job Applicant Applies

**Action:** Applicant submits job application from careers page

**Who Gets Notified:**
- ?? **Applicant** ? Receives: "We received your application for [Job Title]. Reference: [ID]. We'll contact you within 1 week."
- ?? **HR Team (Admin)** ? Receives: "New application for [Job Title] from [Name]. Download resume: [link]. Application ID: [ID]"
- ?? **Hiring Manager** ? Receives: "New candidate applied for [Job Title]. Review application: [link]"
- ?? **Dashboard Alert** ? Job applications counter increases

---

#### ? When Admin Updates Job Application Status

**Action:** Admin changes job application status (Shortlisted, Interview, Offered, Rejected)

**Who Gets Notified:**
- ?? **Applicant** ? Receives status-specific email:
  - **Shortlisted:** "Congratulations! You've been shortlisted for [Job Title]. Next step: Interview on [Date]"
  - **Interview:** "Your interview is scheduled for [Date] at [Time]. Prepare to discuss: [details]"
  - **Offered:** "We're excited to offer you the position of [Job Title]! Salary: [Amount]. Start date: [Date]"
  - **Rejected:** "Thank you for applying. We've decided to move forward with other candidates."
- ?? **HR Team** ? Receives: "[Applicant Name] status updated: [Job Title] ? [New Status]"

---

### Contact Inquiry Actions & Notifications

#### ? When Customer Submits Contact Form

**Action:** Customer fills contact form on website and submits

**Who Gets Notified:**
- ?? **Customer** ? Receives: "We received your message '[Subject]'. We'll respond within 24 hours. Reference: [ID]"
- ?? **Support Team (Admin)** ? Receives: "New inquiry from [Customer Name] ([Email]). Subject: [Subject]. Message: [Full text]"
- ?? **Dashboard Alert** ? New inquiries counter increases (Status: New)

---

#### ? When Admin Replies to Inquiry

**Action:** Admin clicks "Reply" on contact inquiry and sends response

**Who Gets Notified:**
- ?? **Customer** ? Receives: "[Admin Name] replied to your inquiry '[Subject]':\n\n[Admin's message]\n\nReply to this email for further assistance."
- ?? **Support Team** ? Receives: "Reply sent to [Customer Name] regarding '[Subject]'. Status: Replied"
- ?? **Inquiry Status** ? Automatically changes from "New" ? "Replied"

---

### Newsletter Actions & Notifications

#### ? When User Subscribes to Newsletter

**Action:** User enters email on website and clicks "Subscribe to Newsletter"

**Who Gets Notified:**
- ?? **Subscriber** ? Receives: "Thank you for subscribing! You'll receive our latest news, tips, and exclusive offers. Manage preferences: [link]"
- ?? **Newsletter Team (Admin)** ? Receives: "New subscriber: [Email]. Total subscribers: [Count]"
- ?? **Dashboard Alert** ? Subscriber count increases

---

#### ? When Admin Sends Newsletter Campaign

**Action:** Admin goes to Newsletter ? Click "Send Newsletter" ? Enter subject/content ? Click "Send Campaign"

**Who Gets Notified:**
- ?? **All Newsletter Subscribers** ? Receive: "[Newsletter Subject]\n\n[Content with images and links]\n\nUnsubscribe: [link]"
- ?? **Newsletter Team** ? Receives: "Newsletter campaign sent to [X] subscribers. Subject: '[Subject]'. Delivery status: Success. Open rate tracking enabled."
- ?? **Analytics Update** ? Newsletter analytics page shows send metrics

---

### Payment Actions & Notifications

#### ? When Customer Completes Payment

**Action:** Customer completes payment on checkout page (course, training, product purchase)

**Who Gets Notified:**
- ?? **Customer** ? Receives: "Payment Successful!\n\nAmount: [Amount]\nTransaction ID: [ID]\nCourse: [Name]\n\nAccess your purchase: [link]\nInvoice: [PDF link]"
- ?? **Finance Team (Admin)** ? Receives: "Payment received: [Amount] from [Customer Name]. Transaction: [ID]. Status: Completed. Invoice generated."
- ?? **Course Team** ? Receives: "New enrollment: [Customer Name] for [Course Name]. Payment confirmed."
- ?? **Dashboard Update** ? Revenue dashboard updates, transaction listed

---

#### ? When Super Admin Processes Refund

**Action:** Super Admin clicks Payment ? Select completed payment ? Click "Process Refund" ? Confirm

**Who Gets Notified:**
- ?? **Customer** ? Receives: "Your refund has been processed!\n\nRefund Amount: [Amount]\nOriginal Transaction: [ID]\nStatus: Processing\nExpected in your account: 3-5 business days"
- ?? **Finance Team** ? Receives: "Refund processed: [Amount] for [Customer Name]. Original transaction: [ID]. Refund ID: [ID]. Status: Processing"
- ?? **Dashboard Update** ? Refund status tracked, accounting updated

---

### User Management Actions & Notifications (Super Admin Only)

#### ? When Super Admin Creates New Admin User

**Action:** Super Admin ? Users ? Click "+ New User" ? Fill details ? Click "Create"

**Who Gets Notified:**
- ?? **New Admin User** ? Receives: "Welcome to ZyraTech Admin Portal!\n\nYour account created.\nRole: [Role]\nDepartment: [Department]\n\nSet your password: [link]\n\nFirst login guide: [link]"
- ?? **Super Admin** ? Receives: "New admin user created: [Name] ([Email]). Role: [Role]. Activation link sent."
- ?? **Security Team** ? Receives: "New admin account created. Username: [Email]. Role: [Role]. Please verify."

---

#### ? When Super Admin Changes User Role

**Action:** Super Admin ? Users ? Select user ? Change Role dropdown ? Click "Save"

**Who Gets Notified:**
- ?? **User** ? Receives: "Your role in ZyraTech Admin has been updated!\n\nPrevious: [Old Role]\nNew: [New Role]\n\nYour permissions have changed. New features available: [list]"
- ?? **Super Admin** ? Receives: "Role updated for [User Name]: [Old Role] ? [New Role]"
- ?? **Security Team** ? Receives: "Permission change alert: [User Name] role updated from [Old Role] to [New Role]"
- ?? **Audit Log** ? Action recorded with timestamp

---

### Content Management Actions & Notifications

#### ? When Editor Creates Draft Content

**Action:** Editor ? Content ? Courses/Blog ? Click "+ New" ? Fill ? Click "Save as Draft"

**Who Gets Notified:**
- ?? **Content Manager (Admin)** ? Receives: "[Editor Name] created draft [Type]: '[Title]'. Please review for publication: [link]"
- ?? **Dashboard** ? Draft counter increases
- ?? **Pending Actions** ? Listed as "Content awaiting approval"

---

#### ? When Admin Publishes Content

**Action:** Admin ? Content section ? Find draft ? Click "Edit" ? Click "Publish"

**Who Gets Notified:**
- ?? **Editor (who created it)** ? Receives: "Your content published! '[Title]' is now live. View: [link]. Analytics: [link]"
- ?? **Marketing Team** ? Receives: "New [content type] published: '[Title]'. Promote on social media. Details: [link]"
- ?? **Relevant Subscribers** ? Receive: "Check out our new [type]: '[Title]' - [description]. Learn more: [link]"
- ?? **Website** ? Content now visible to public
- ?? **Dashboard** ? Published content counter updates

---

### Quick Reference: Notification Matrix

| Action | Triggered By | Primary Recipients | Secondary Recipients | Instant? |
|--------|--------------|-------------------|----------------------|-----------|
| Course Application | Student | Student + Training Team | Finance (if paid) | ? Yes |
| Course Approval | Admin | Student + Training Team | Finance | ? Yes |
| Course Rejection | Admin | Student + Training Team | — | ? Yes |
| Job Application | Applicant | Applicant + HR Team | Hiring Manager | ? Yes |
| Job Status Change | Admin | Applicant + HR Team | — | ? Yes |
| Contact Form | Customer | Customer + Support | Department Lead | ? Yes |
| Contact Reply | Admin | Customer + Support | — | ? Yes |
| Newsletter Subscribe | Subscriber | Subscriber + Newsletter Team | — | ? Yes |
| Newsletter Send | Admin | All Subscribers | Newsletter Team | ? Yes |
| Payment Complete | Customer | Customer + Finance | Course Team | ? Yes |
| Refund Process | Super Admin | Customer + Finance | — | ? Yes |
| New Admin User | Super Admin | New User + Super Admin | Security | ? Yes |
| Role Change | Super Admin | User + Super Admin | Security | ? Yes |
| Draft Created | Editor | Content Manager | — | ? Yes |
| Content Published | Admin | Editor + Marketing + Subscribers | — | ?? 1 hour |

---

### Email Preferences & Unsubscribe

**Transactional Emails** (Cannot unsubscribe):
- ? Password resets
- ? Account confirmations
- ? Application status updates
- ? Payment receipts
- ? Admin notifications

**Marketing/Newsletter Emails** (Can unsubscribe):
- ?? Newsletter campaigns
- ?? New content announcements
- ?? Promotional emails

**Preference Management:**
- Users can manage preferences: Settings ? Email Preferences
- All marketing emails include "Unsubscribe" link at bottom
- Unsubscribe requests processed within 24 hours

---

## Additional Important Information

### When Emails Might Not Arrive

**Common Issues:**
1. **Email in spam/junk** - Check junk folder first
2. **Incorrect email address** - Verify user profile has correct email
3. **Bounce/invalid email** - Email address doesn't exist or is blocked
4. **Unsubscribed** - User previously unsubscribed from marketing emails
5. **SMTP misconfigured** - Super Admin: Check Settings ? Email Configuration

**Troubleshooting Steps:**
1. Ask recipient to check spam folder
2. Verify email in user profile is correct (no typos)
3. Super Admin: Verify SMTP settings in Settings ? Email Configuration
4. Check AWS SES logs for delivery failures
5. Contact IT support if issue persists

---

### Best Practices for Admin Team

**Remember:**
1. ? **Response times matter** - Aim to respond to inquiries within 24 hours
2. ? **Double-check emails** - Verify recipient email addresses before sending bulk emails
3. ? **Personalize responses** - Use customer names in reply messages
4. ? **Archive communications** - All emails are logged for compliance
5. ? **Test before sending** - Send test newsletters to yourself first
6. ? **Monitor delivery** - Check newsletter analytics after sending campaigns

---

## Role Permissions Summary

| Feature | Super Admin | Admin | Editor | Viewer |
|---------|:-----------:|:-----:|:------:|:------:|
| Create Content | ? | ? | ? | ? |
| Publish Content | ? | ? | ? | ? |
| Delete Content | ? | ? | ? | ? |
| View Payments | ? | ? | ? | ? |
| Process Refunds | ? | ? | ? | ? |
| View Revenue | ? | ? | ? | ? |
| Manage Users | ? | ? | ? | ? |
| Assign Roles | ? | ? | ? | ? |
| Reply to Inquiries | ? | ? | ? | ? |
| Send Newsletters | ? | ? | ? | ? |
| View Analytics | ? | ? | ? | ? |
| View Activity Logs | ? | ? | ? | ? |
| Edit Settings | ? | ? | ? | ? |

---

## Support & Contact

**For Questions About:**
- **Permissions/Access** ? Contact your Super Admin
- **Email Issues** ? Contact IT Support
- **System Features** ? Refer to this guide or contact your manager
- **Technical Problems** ? Report to Backend Team

---

**Document Version:** 2.0  
**Prepared For:** ZyraTech Admin Team  
**Effective Date:** November 20, 2026  
**Next Review:** February 20, 2027




---

## Feedback & Continuous Improvement

### We Want Your Input!

This guide is a living document. Continuous improvement based on your feedback. If something is unclear, missing, or could be better explained, tell us.

### How to Provide Feedback

**Option 1: Email Feedback**
- Send to: feedback@zyratech.com
- Subject: Admin Guide Feedback - [Your Topic]
- Include: What section needs improvement, What was unclear, Your suggestion

**Option 2: Feedback Form**
- Go to: Admin Portal ? Settings ? Help & Feedback
- Click Report Issue with Guide
- Select which section
- Describe the problem
- Click Submit Feedback

**Option 3: Team Channel**
- Post in: #admin-feedback Slack channel
- Tag: @Admin Documentation Team
- Share what needs improvement
- Other admins can add comments

### What We're Looking For

? Clarity issues - I didn't understand what this means
? Missing information - I couldn't find info about
? Workflow problems - This process is too complicated
? Feature questions - Does the system support
? Bug reports - I got an error saying
? Suggestions - It would be helpful if

### Feedback Response Process

1. You submit feedback ? We receive it
2. Admin Documentation Team analyzes within 48 hours
3. We assess: clarity issue, missing info, bug, or suggestion?
4. We make changes to the guide
5. You get notified via email when updated
6. Guide version increases (we track all changes)

### Recent Improvements Based on Feedback

| Version | What Changed | Why | Feedback From |
|---------|--------------|-----|----------------|
| 2.0 | Added System Actions & Notifications section | Admins confused about email flows | 5+ admins requested |
| 1.5 | Added Common Tasks & Workflows section | Step-by-step examples were missing | Training team |
| 1.2 | Clarified permission tables | Editors thought they could publish | Multiple role confusion |

### Thank You!

Every piece of feedback helps us make this guide better for the entire team.

**Current Version:** 2.0 with Feedback Loop Active

---

