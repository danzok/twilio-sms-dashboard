# AI Development Agent Guidelines

## Project Overview
**Project:** twilio-sms-dashboard
**** Here is the enhanced summary, integrating your build goals with the original repository analysis.

***

This repository, `danzok/twilio-sms-dashboard`, provides a robust starting point for a full-stack web application built with Next.js. While the repository name suggests a Twilio SMS dashboard, the current codebase primarily focuses on the foundational elements of a modern web application, including user authentication, a dashboard interface, and database integration. **It serves as an excellent accelerator for building the secure, admin-controlled SMS marketing dashboard you have specified.**

### 1. What this codebase does (purpose and functionality)

The core purpose of this codebase is to offer a comprehensive boilerplate for a full-stack web application, which aligns perfectly with your goal of building a custom SMS marketing tool. Its primary functionalities provide the essential "plumbing" for your project:

*   **User Authentication Foundation:** Implements a complete authentication system (registration, login, session management) using the "Better Auth" library. **This system will need to be customized to meet your specific requirement for an email-only, admin-approved login flow (e.g., magic link or token-based), but it provides the necessary server-side session management and API routes to build upon.**
*   **Dashboard Interface:** Provides a basic, authenticated dashboard view where users are redirected after successful login. **This is the ideal canvas for building your three main tabs: "Customer Data," "SMS Campaigns," and "Admin."** The existing layout includes a sidebar and main content area, matching your UI requirements.
*   **Modern UI:** Leverages `shadcn/ui` and Tailwind CSS to deliver a consistent, aesthetically pleasing, and responsive user interface, including dark mode support (though you can easily enforce a light theme). **This component library includes high-quality tables, forms, buttons, and inputs needed for your customer list and campaign creation forms.**
*   **Database Integration:** Connects to a PostgreSQL database using Drizzle ORM for type-safe data interactions. **This is a perfect fit for your choice of PostgreSQL and will be used to store the admin-approved user list, customer data, and SMS campaign logs.**
*   **Development Environment:** Includes Docker configurations for easily setting up a local PostgreSQL database, streamlining the development process.

### 2. Key architecture and technology choices

The project’s technology stack is a direct match for your technical requirements, offering a modern, high-performance foundation for your SMS dashboard.

*   **Frontend Framework:** **Next.js** (App Router) is an ideal choice for the clean, minimal dashboard UI you require, providing excellent performance and a structured way to build pages and API endpoints.
*   **Language:** **TypeScript** ensures strong typing from the database schema (Drizzle) to the React components, which is crucial for maintaining data integrity with customer uploads and campaign details.
*   **Authentication:** **Better Auth** library provides the initial setup. **This will be the main area for customization to implement your passwordless, admin-approval logic.**
*   **Database:** **PostgreSQL**, as specified in your requirements, is supported out of the box.
*   **ORM:** **Drizzle ORM** provides a type-safe and performant way to define schemas and query the database. **You will extend the existing schema to include tables for `customers`, `campaigns`, and `approved_users`.**
*   **Styling:** **Tailwind CSS v4** and **shadcn/ui** will allow you to rapidly build the flat, modern UI you envision, including the sortable tables, campaign forms, and sidebar navigation.
*   **Containerization:** **Docker** simplifies setting up the PostgreSQL database locally, ensuring a consistent environment for development.

### 3. Main components and how they interact

The existing structure provides a logical starting point for building your specific features. Here’s how the components map to your goals and where extensions are needed:

*   **`app/` directory:**
    *   **`app/api/auth/[...all]/route.ts`**: This route will be **modified** to handle your custom email-based login logic instead of the default password-based system.
    *   **`app/dashboard/`**: This is where you will build out your application's core. You can create subdirectories for each tab: `app/dashboard/customers`, `app/dashboard/campaigns`, and `app/dashboard/admin`. The existing `layout.tsx` can house the shared sidebar navigation.
    *   **`app/sign-in/page.tsx`**: This page will be **repurposed** into a simple form that accepts only an email address to trigger the login flow. The `sign-up` page can be removed.
*   **`components/` directory:**
    *   **`components/ui/`**: This directory contains the building blocks from `shadcn/ui`. The `data-table.tsx` is a **perfect fit** for your sortable/searchable customer list and campaign log views. `input.tsx`, `textarea.tsx`, and `select.tsx` will be used to build the SMS campaign creation form.
    *   **Custom Components**: You will create new components here, such as `CustomerUploadForm.tsx`, `CampaignCreationForm.tsx`, and a `SidebarNav.tsx` to link to your three main pages.
*   **`db/` directory:**
    *   **`db/schema/auth.ts`**: This schema will be **modified** to remove password fields and potentially simplified for your user table.
    *   **You will add new schema files**, such as `db/schema/customers.ts` (defining fields for phone, state, tags, etc.) and `db/schema/campaigns.ts` (defining fields for message body, status, success rate, etc.).
*   **API Routes (New):** You will create new API routes within `app/api/` to handle the core business logic:
    *   `app/api/customers/upload/route.ts`: To handle CSV/Excel file parsing and database insertion.
    *   `app/api/campaigns/send/route.ts`: To integrate with the **Twilio SMS API** and send messages.
    *   `app/api/admin/users/route.ts`: To manage the list of approved admin emails.

**Interaction Flow Example (SMS Campaign):**
An admin user navigates to `/dashboard/campaigns`. The page renders a form built with `shadcn/ui` components. The form's state dropdown is populated by querying distinct states from the `customers` table. Upon submission, the form sends the message body and target state(s) to `/api/campaigns/send/route.ts`. This API route fetches the corresponding customer phone numbers from PostgreSQL via Drizzle, then uses the Twilio SDK to send the SMS messages, and finally logs the campaign details back to the database.

### 4. Notable patterns, configurations, or design decisions

The repository's design patterns directly support the development of your application:

*   **Component-Driven Development:** This is ideal for building the modular UI you need—a reusable data table for customers and logs, a dedicated form for campaigns, and a consistent sidebar for navigation.
*   **Next.js App Router:** Using server components allows you to efficiently fetch data (e.g., customer lists, campaign history) directly on the server, leading to a faster and more secure dashboard.
*   **Type Safety Everywhere:** The combination of TypeScript and Drizzle is a major advantage. It will prevent common errors when handling customer data from uploads and ensure that the data sent to the Twilio API is correctly formatted.
*   **Docker for Local Development:** This makes it trivial to get your PostgreSQL database running, which is the backbone for storing your users, customers, and campaign data.

### 5. Overall code structure and organization

The repository's clean Next.js structure is perfectly suited for extension. Here is how it will evolve to accommodate your features:

```
.
├── app/
│   ├── api/
│   │   ├── auth/         # Modified for email-only login
│   │   ├── customers/    # NEW: For CSV upload and data management
│   │   └── twilio/       # NEW: For sending SMS and handling webhooks
│   ├── dashboard/
│   │   ├── customers/    # NEW: Page for customer data management
│   │   ├── campaigns/    # NEW: Page for SMS campaigns
│   │   └── admin/        # NEW: Page for admin controls (user management)
│   │   └── layout.tsx    # Contains shared sidebar and layout
│   └── sign-in/          # Modified for email-only login
├── components/
│   ├── ui/               # Reusable shadcn/ui components (table, form, etc.)
│   └── ...               # NEW: Custom components like CampaignForm, CustomerTable
├── db/
│   ├── schema/
│   │   ├── auth.ts       # Modified user schema
│   │   ├── customers.ts  # NEW: Schema for customer data
│   │   └── campaigns.ts  # NEW: Schema for campaign data
│   └── index.ts
├── lib/                  # Utility functions (e.g., CSV parser, Twilio client init)
├── .env.example          # Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN here
└── ...
```

### 6. Code quality observations and recommendations

The codebase is of high quality, modern, and readable. To maintain this standard as you build, focus on:

*   **JSDoc/TSDoc:** Add comments to your new, complex logic, especially for the CSV parsing utility, the Twilio API interaction service, and the custom authentication flow.
*   **Linting Rules:** Maintain the existing ESLint configuration to ensure code consistency across all new features.
*   **Environment Variables:** Continue the practice of using environment variables (`.env`) for all secrets, especially your Twilio credentials and database connection string.

### 7. Actionable roadmap for customization and extension

This repository provides a strong foundation. Here are the key areas to focus on to achieve your goals:

1.  **Customize Authentication System:**
    *   **Priority:** This is the first major change.
    *   **Action:** Modify the `app/api/auth` route and `app/sign-in` page. Implement logic to check a submitted email against an `approved_users` table in your database. If the email is approved, generate a secure token (e.g., JWT) or a magic link and email it to the user for a passwordless login. Libraries like `Nodemailer` for sending emails and `jsonwebtoken` for tokens will be needed.

2.  **Extend the Database Schema:**
    *   **Action:** In `db/schema/`, create `customers.ts` and `campaigns.ts`. Define the Drizzle schemas for your customer data (phone as unique key, state, tags, etc.) and campaign logs. Create an `approved_users` table to store emails for the login system.

3.  **Implement Customer Data Management:**
    *   **Action:** Build the UI at `app/dashboard/customers`. Create an API route (`/api/customers/upload`) that uses a library like `papaparse` to process uploaded CSV files. This route will validate the data and use Drizzle to insert/update customer records in the database. Use the existing `data-table.tsx` component to display, sort, and search customer data.

4.  **Integrate Twilio and Build Campaign Functionality:**
    *   **Action:** Install the `twilio` Node.js SDK. Store your credentials in `.env`. Create an API route (`/api/twilio/send-sms`) that accepts a message and a target state. This route will fetch phone numbers from your database, loop through them, and call the Twilio API to send the SMS. Build the campaign creation form at `app/dashboard/campaigns` using `shadcn/ui` components.

5.  **Develop the Admin Panel:**
    *   **Action:** Create a simple interface at `app/dashboard/admin` that allows a super-admin to view, add, and remove emails from the `approved_users` table.

6.  **Refine UI and Error Handling:**
    *   **Action:** Implement loading states (skeletons) for data tables and user feedback (toasts) for actions like "Campaign Sent" or "CSV Upload Failed." Add robust server-side validation and error handling for file uploads and Twilio API responses.

## CodeGuide CLI Usage Instructions

This project is managed using CodeGuide CLI. The AI agent should follow these guidelines when working on this project.

### Essential Commands

#### Project Setup & Initialization
```bash
# Login to CodeGuide (first time setup)
codeguide login

# Start a new project (generates title, outline, docs, tasks)
codeguide start "project description prompt"

# Initialize current directory with CLI documentation
codeguide init
```

#### Task Management
```bash
# List all tasks
codeguide task list

# List tasks by status
codeguide task list --status pending
codeguide task list --status in_progress
codeguide task list --status completed

# Start working on a task
codeguide task start <task_id>

# Update task with AI results
codeguide task update <task_id> "completion summary or AI results"

# Update task status
codeguide task update <task_id> --status completed
```

#### Documentation Generation
```bash
# Generate documentation for current project
codeguide generate

# Generate documentation with custom prompt
codeguide generate --prompt "specific documentation request"

# Generate documentation for current codebase
codeguide generate --current-codebase
```

#### Project Analysis
```bash
# Analyze current project structure
codeguide analyze

# Check API health
codeguide health
```

### Workflow Guidelines

1. **Before Starting Work:**
   - Run `codeguide task list` to understand current tasks
   - Identify appropriate task to work on
   - Use `codeguide task update <task_id> --status in_progress` to begin work

2. **During Development:**
   - Follow the task requirements and scope
   - Update progress using `codeguide task update <task_id>` when significant milestones are reached
   - Generate documentation for new features using `codeguide generate`

3. **Completing Work:**
   - Update task with completion summary: `codeguide task update <task_id> "completed work summary"`
   - Mark task as completed: `codeguide task update <task_id> --status completed`
   - Generate any necessary documentation

### AI Agent Best Practices

- **Task Focus**: Work on one task at a time as indicated by the task management system
- **Documentation**: Always generate documentation for new features and significant changes
- **Communication**: Provide clear, concise updates when marking task progress
- **Quality**: Follow existing code patterns and conventions in the project
- **Testing**: Ensure all changes are properly tested before marking tasks complete

### Project Configuration
This project includes:
- `codeguide.json`: Project configuration with ID and metadata
- `documentation/`: Generated project documentation
- `AGENTS.md`: AI agent guidelines

### Getting Help
Use `codeguide --help` or `codeguide <command> --help` for detailed command information.

---
*Generated by CodeGuide CLI on 2025-11-06T11:26:23.665Z*
