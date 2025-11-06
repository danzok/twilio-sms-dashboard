# Project Requirements Document

# Project Requirements Document: Twilio SMS Dashboard

## 1. Project Overview

The Twilio SMS Dashboard is a secure, admin-controlled web application that enables organizations to manage customer lists and run SMS marketing campaigns. It provides an email-only, passwordless authentication flow where only pre-approved admins can log in. Once authenticated, admins can upload customer data, segment recipients by state, compose and send SMS messages through the Twilio API, and review historical campaign results.

This tool solves the problem of fragmented SMS campaign management by combining customer data handling, message composition, delivery, and reporting into a single dashboard. Key objectives include: ensuring only authorized users can access the system, simplifying bulk customer uploads, providing a reliable Twilio integration for high success rates, and offering clear campaign logs and basic analytics (send counts and success rates). Success is measured by zero unauthorized access, fast data processing (uploads in under 10 seconds for 1,000 records), and at least a 99% message delivery success rate.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (Version 1):**

*   Email-only, passwordless login with magic links or JWTs for pre-approved admin emails.
*   Admin interface to view, add, and remove approved user emails.
*   CSV/Excel customer upload endpoint with phone, state, and optional tags; server-side validation and bulk insert/update via Drizzle ORM.
*   Dashboard UI with three tabs (Customer Data, SMS Campaigns, Admin) using Next.js App Router and shadcn/ui components.
*   Sortable, searchable, paginated customer table.
*   Campaign creation form to select target state(s), compose message, and send SMS via Twilio Node.js SDK.
*   Campaign history view showing send counts, success rates, timestamps, and export to CSV.
*   Docker setup for local PostgreSQL; environment variable configuration (`.env.example`).

**Out-of-Scope (Phase 2 or later):**

*   Advanced audience segmentation beyond state (e.g., tags, demographics).
*   Scheduled or recurring campaigns.
*   Multimedia messaging (MMS) or email campaigns.
*   Role-based permissions beyond basic admin access.
*   In-depth analytics or A/B testing.
*   Mobile or native app versions.
*   Multi-language (i18n) support.

## 3. User Flow

When an approved admin visits the dashboard, they land on a simple sign-in page requesting their email address. If their email is in the `approved_users` table, the system sends a time-limited magic link or JWT via email. Clicking the link logs them in and redirects them to the main dashboard layout, which features a sidebar with three navigation items: Customer Data, SMS Campaigns, and Admin.

In “Customer Data,” the admin uploads a CSV/Excel file of customer contacts, which is parsed and validated server-side. Valid records appear in a sortable, filterable table. Next, in “SMS Campaigns,” the admin selects one or more states, writes the message body, and clicks “Send.” The system fetches matching phone numbers, dispatches SMS messages via the Twilio SDK, and logs the results. Finally, in “Admin,” the super-admin can add or remove emails from the approved list. Throughout, toast notifications provide feedback on successes or errors, and skeleton loaders indicate in-progress operations.

## 4. Core Features

*   **Passwordless Admin Authentication**: Email submission, magic-link or JWT issuance, email delivery via Nodemailer.
*   **Approved Users Management**: CRUD API and UI for the `approved_users` table.
*   **Customer Upload & Table**: CSV/Excel parsing (Papaparse), validation (phone format, state), batch insert/update, data-table UI with sort, filter, pagination.
*   **Campaign Builder & Sender**: Form to choose states and message body, Twilio integration for SMS dispatch, batch processing, delivery status tracking.
*   **Campaign History**: Table view of past campaigns with send counts, success rates, timestamps, and CSV export.
*   **Common Layout & Navigation**: Shared sidebar and top-level layout with light-theme enforcement and authentication guard.

## 5. Tech Stack & Tools

*   **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS v4, shadcn/ui components.
*   **Backend**: Node.js (Next.js API routes), TypeScript, Drizzle ORM, PostgreSQL.
*   **Authentication**: Better Auth (customized for passwordless), JWT or magic links, Nodemailer for emails.
*   **SMS Provider**: Twilio Node.js SDK, environment variables for `TWILIO_ACCOUNT_SID` and `TWILIO_AUTH_TOKEN`.
*   **Data Parsing**: Papaparse for CSV/Excel uploads.
*   **Containerization**: Docker Compose for local PostgreSQL.
*   **IDE & Plugins**: VS Code with ESLint, Prettier, Tailwind CSS IntelliSense, Drizzle VSCode plugin.

## 6. Non-Functional Requirements

*   **Performance**: Handle uploads of up to 10,000 records in under 60 seconds; page loads under 2 seconds on 3G.
*   **Security**: All API routes require authenticated sessions; secrets stored in environment variables; HTTPS enforcement in production.
*   **Scalability**: Stateless API routes; Horizontally scalable with server-side session store (e.g., Redis) if needed.
*   **Usability**: Clear form validation errors; toast notifications; accessible components (ARIA roles, keyboard navigation).
*   **Reliability**: 99.9% uptime SLA; automatic retry logic for Twilio failures.

## 7. Constraints & Assumptions

*   Twilio API credentials and service are available and within rate limits.
*   PostgreSQL v14+ is the chosen database and accessible via Docker or managed cloud instance.
*   Emails for magic links are deliverable (SMTP server configured in Nodemailer).
*   Admins have modern browsers supporting ES2020 and CSS Grid/Flexbox.

## 8. Known Issues & Potential Pitfalls

*   **API Rate Limits**: Twilio enforces per-second limits. Mitigation: batch messages with small delays or use Twilio’s bulk messaging API.
*   **Large File Uploads**: Very large CSVs can time out. Mitigation: enforce file size limits (e.g., 5 MB) and implement streaming parsing.
*   **Email Delivery Delays**: Magic links may be delayed by SMTP. Mitigation: show clear “Link sent” message and resend option with cooldown.
*   **Data Consistency**: Concurrent uploads may overwrite. Mitigation: use database transactions and unique constraints on phone numbers.
*   **Security Gaps**: Misconfigured CORS or environment leaks. Mitigation: lock down CORS to your domain, audit `.env` usage, and use `next-secure-headers`.

This document defines all required features, flows, and technical details for the Twilio SMS Dashboard’s first version. It serves as the single source of truth for subsequent technical guides and implementation tasks.


---
**Document Details**
- **Project ID**: a56ebea0-b0ca-4e92-b591-7f735204877f
- **Document ID**: 96d08996-d2c2-4580-8ca9-a5102639f7ae
- **Type**: custom
- **Custom Type**: project_requirements_document
- **Status**: completed
- **Generated On**: 2025-11-06T07:53:35.459Z
- **Last Updated**: 2025-11-06T11:24:05.092Z
