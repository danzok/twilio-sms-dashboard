# Tech Stack Document

# Tech Stack Document for Twilio SMS Dashboard

This document explains the technology choices behind the Twilio SMS Dashboard in clear, everyday language. It shows how each part works and why it was chosen, so anyone can understand how the app is built and maintained.

## 1. Frontend Technologies

These are the tools used to build the parts of the app you see and interact with in your web browser:

- **Next.js (App Router)**
  • A popular framework that sits on top of React. It helps organize pages, load data efficiently on the server, and improve overall performance.  
  • Provides built-in support for creating secure API routes alongside your user interface.

- **React**
  • The core library for building user interfaces. It breaks the UI into small, reusable pieces called components.

- **TypeScript**
  • An extension of JavaScript that adds “types” (simple labels for your data).  
  • Helps catch errors early, so you have fewer bugs and more confidence when making changes.

- **Tailwind CSS v4**
  • A styling tool that uses simple class names to apply consistent, modern-looking designs.  
  • Offers full control over colors, spacing, and layout without writing custom CSS from scratch.

- **shadcn/ui**
  • A library of ready-made, styled components (buttons, forms, tables, etc.) built on top of Tailwind.  
  • Speeds up development and ensures a polished, cohesive look and feel.

- **Common UI Patterns**
  • **Data Tables** for listing customers and campaign logs with sorting, searching, and pagination.  
  • **Forms and Inputs** for uploading customer lists, creating campaigns, and managing admin users.  
  • **Sidebar Navigation** for switching between Customer Data, SMS Campaigns, and Admin Controls.

## 2. Backend Technologies

These components power the behind-the-scenes functionality, handling data storage, business logic, and integrations:

- **Node.js & Next.js API Routes**
  • Next.js includes server-side routes that let you write backend code alongside your pages.  
  • No separate server framework is needed—everything runs in a unified environment.

- **Better Auth (Customized)**
  • A prebuilt authentication library that provides user sessions and secure login flows.  
  • We’ve extended it to support passwordless, email-only login with admin approval.  
  • Users submit their email, the system checks against an `approved_users` list, and then sends a magic link or token.

- **Database: PostgreSQL**
  • A reliable, open-source database used to store users, customers, and campaign logs.  
  • Known for strong data integrity and the ability to handle large datasets smoothly.

- **Drizzle ORM**
  • A lightweight tool that maps database tables to TypeScript code.  
  • Ensures queries are type-safe, meaning your code and database always agree on the shape of your data.

- **Parsing Library: PapaParse**
  • Used in the file-upload endpoint to read CSV or Excel files of customer data.  
  • Validates phone numbers, states, and tags before saving them to the database.

- **Email & Token Tools**
  • **Nodemailer** for sending authentication emails (magic links).  
  • **jsonwebtoken** for creating secure, time-limited tokens when needed.

- **Twilio Node.js SDK**
  • Official library to talk to Twilio’s SMS API.  
  • Handles sending messages, checking delivery status, and logging results automatically.

## 3. Infrastructure and Deployment

These choices make it easy to develop, deploy, and maintain the application:

- **Docker**
  • Uses containers to spin up a local PostgreSQL database quickly.  
  • Ensures everyone on the team has the same development environment without manual setup.

- **Version Control: Git & GitHub**
  • Tracks all code changes over time, making it easy to review history, branch off for new features, and collaborate.  
  • GitHub can host the code, run automated checks, and manage pull requests.

- **CI/CD (Optional)**
  • Tools like GitHub Actions can run tests, lint checks, and database migrations automatically on each code push.  
  • Ensures new code is tested and validated before going live.

- **Environment Variables**
  • Keeps secrets (database URLs, Twilio keys, email credentials) out of the code.  
  • Each environment—local, staging, production—can have its own configuration safely.

- **Linting & Formatting**
  • **ESLint** to enforce consistent code style and catch potential bugs early.  
  • **Prettier** to format code automatically, saving time and avoiding style debates.

## 4. Third-Party Integrations

These services and APIs extend functionality without reinventing the wheel:

- **Twilio SMS API**
  • Sends text messages to customer phone numbers.  
  • Provides delivery receipts and error reporting, which we store in the campaign logs.

- **Email Service (via Nodemailer)**
  • Sends magic-link login emails to approved users.  
  • Can be configured with services like Gmail, SendGrid, or any SMTP provider.

- **Analytics & Monitoring (Optional)**
  • You can plug in services like Google Analytics or Sentry for usage tracking and error reporting.  
  • Helps understand how the dashboard is used and catch issues in real time.

## 5. Security and Performance Considerations

We’ve built in several measures to keep data safe and the app running smoothly:

- **Passwordless, Admin-Approved Login**
  • Users can only sign in with an email that has been pre-approved by an admin.  
  • Eliminates password-management headaches and reduces attack surface.

- **Token-Based Sessions**
  • Uses secure tokens or magic links with expiration times to prevent unauthorized access.  
  • All sensitive operations (like sending SMS) happen on the server—client code never holds secrets.

- **Data Validation & Sanitization**
  • Uploaded CSV files are checked for valid phone numbers, states, and tags before inserting into the database.  
  • Prevents malformed or malicious data from entering the system.

- **Type-Safe Code (TypeScript & Drizzle)**
  • Helps avoid common bugs by ensuring that data always matches the expected structure.  
  • Reduces runtime errors in production.

- **Server-Side Rendering & Caching**
  • Next.js can render pages on the server, speeding up initial load times and improving SEO.  
  • Data-fetching happens in controlled server components, reducing unnecessary client requests.

- **Database Indexing**
  • We recommend adding indexes on columns that are frequently searched (e.g., `state` in customers) to speed up queries.

## 6. Conclusion and Overall Tech Stack Summary

This Twilio SMS Dashboard brings together a modern, maintainable set of tools that achieve your goals of a secure, admin-controlled SMS marketing platform:

- **User-Friendly Frontend**: Next.js, React, TypeScript, Tailwind CSS, and shadcn/ui give you a fast, responsive, and consistent user experience.
- **Solid Backend**: Node.js with Next.js API routes, Better Auth, PostgreSQL, and Drizzle ORM provide a robust foundation for data management and business logic.
- **Smooth Development & Deployment**: Docker, Git/GitHub, ESLint, and Prettier keep the team aligned and the code quality high.
- **Powerful Integrations**: Twilio’s SMS API and Nodemailer handle messaging and authentication emails without reinventing the wheel.
- **Built-In Security & Performance**: Passwordless login, token-based sessions, data validation, and server-side rendering ensure your app remains safe and snappy.

Together, these technologies deliver a reliable, scalable, and easy-to-use dashboard for managing customer data, running SMS campaigns, and controlling admin access—all without overwhelming complexity.

---
**Document Details**
- **Project ID**: a56ebea0-b0ca-4e92-b591-7f735204877f
- **Document ID**: 713ac9e9-19c6-4011-9734-6f085bfb980d
- **Type**: custom
- **Custom Type**: tech_stack_document
- **Status**: completed
- **Generated On**: 2025-11-06T07:54:54.404Z
- **Last Updated**: N/A
