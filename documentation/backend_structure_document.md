# Backend Structure Document

# Backend Structure Document

## 1. Backend Architecture

We are using Next.js with its App Router to structure all server and client code in a clear, organized way. The key points are:

- **Serverless API Routes**: Each API endpoint lives in the `app/api` folder as a self-contained function. Next.js handles deployment and auto-scaling of these functions.  
- **Server Components**: Pages under `app/dashboard` fetch data on the server before sending HTML to the browser. This reduces client-side work and speeds up page loads.  
- **Client Components**: Interactive UI bits (forms, buttons, tables) live in `components/` and load only when needed.  
- **Modular Design**: We split code by feature—authentication, customer uploads, SMS sending, admin controls—so each part can be developed, tested, and scaled independently.  

This architecture supports:

- **Scalability**: Serverless functions spin up on demand, and the database can grow vertically or horizontally as needed.  
- **Maintainability**: Clear separation between features and a consistent file structure make it easy for new developers to pick up the project.  
- **Performance**: Server-side rendering of data pages plus CDN delivery of static assets keep response times low.

---

## 2. Database Management

Our project uses PostgreSQL, a proven SQL database, along with Drizzle ORM for type-safe queries and schema definitions.

Tech stack for data:

- PostgreSQL (SQL database)  
- Drizzle ORM (TypeScript-friendly data layer)  
- Docker (local development)  
- Managed Postgres service in production (e.g., AWS RDS, Neon, or similar)

Data handling workflow:

1. **Schema Definitions**: We define tables in `db/schema/*.ts` using Drizzle.  
2. **Migrations (future)**: We can add migration scripts to evolve the schema as features grow.  
3. **Data Access**: All reads and writes go through Drizzle in our API routes or server components.  
4. **Local vs. Prod**: Developers spin up a local Postgres via Docker. In production, we connect to a managed database, supplying the connection string via environment variables.

---

## 3. Database Schema

We have three primary tables: **approved_users**, **customers**, and **campaigns**. Below is a human-friendly description, followed by the SQL definitions.

Human-readable tables:

• **approved_users**: Stores the list of emails allowed to log in.  
  – Unique ID (UUID), email address, approval timestamp.  

• **customers**: Holds all customer contact info.  
  – Unique ID (UUID), phone number (unique), state, optional tags (JSON), created and updated timestamps.  

• **campaigns**: Tracks each SMS campaign.  
  – Unique ID (UUID), message body, target states (array), optional tags filter (array), counts for sent, succeeded, failed, creation and send timestamps.  

PostgreSQL schema definition:

```sql
-- approved_users table
CREATE TABLE approved_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  approved_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- customers table
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number TEXT UNIQUE NOT NULL,
  state TEXT NOT NULL,
  tags JSONB NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_customers_state ON customers(state);

-- campaigns table
CREATE TABLE campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message TEXT NOT NULL,
  target_states TEXT[] NOT NULL,
  target_tags TEXT[] NULL,
  sent_count INT NOT NULL DEFAULT 0,
  success_count INT NOT NULL DEFAULT 0,
  failure_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_at TIMESTAMPTZ NULL
);
CREATE INDEX idx_campaigns_sent_at ON campaigns(sent_at);
```  

We can later add a separate **sms_logs** table if we want a row per individual SMS rather than summary counts.

---

## 4. API Design and Endpoints

Our backend exposes a set of RESTful endpoints under `/app/api`, each serving a clear purpose:

1. **Authentication (`/api/auth/[...all]`)**
   - Handles magic-link generation, token verification, session creation.  
   - Extends the Better Auth library to check against `approved_users`.

2. **Customer Upload (`/api/customers/upload`)**
   - Accepts CSV/Excel files, parses them with PapaParse, validates phone, state, tags.  
   - Inserts or updates records in the `customers` table.

3. **Campaign Sending (`/api/twilio/send-sms`)**
   - Accepts payload with message text and target filters (states, tags).  
   - Queries matching customers, calls Twilio SDK to send SMS, updates `campaigns` counts.

4. **Admin Management (`/api/admin/users`)**
   - GET: List all approved emails.  
   - POST: Add a new email to `approved_users`.  
   - DELETE: Remove an email from `approved_users`.

All endpoints require a valid session token. We keep business logic in small utility modules under `lib/`, for example a Twilio client initializer or CSV validation service.

---

## 5. Hosting Solutions

We recommend a cloud-based, serverless approach for minimal ops overhead:

- **Next.js on Vercel**
  • Automatic builds and deployments on git push.  
  • Global CDN for static assets and edge caching.  
  • Built-in auto-scaling for serverless functions.  

- **Managed PostgreSQL**
  • AWS RDS, Neon, or DigitalOcean Database.  
  • Automatically handled backups, point-in-time recovery.  

Benefits:

- **Reliability**: SLA-backed services.  
- **Scalability**: Auto-scaling for both API functions and database read replicas.  
- **Cost-effectiveness**: Pay only for what you use, especially in early stages.

---

## 6. Infrastructure Components

To ensure smooth performance and availability, we layer in several components:

- **CDN (Vercel Edge Network)**: Delivers static assets and cached pages close to users.  
- **Load Balancing**: Built-in to serverless platform; traffic is automatically spread across regions.  
- **Caching**:  
  • HTTP caching headers for static assets.  
  • Optional Redis cache for expensive DB queries (e.g., list of states, tag filters).  
- **Docker (local)**: For spinning up a local Postgres instance and replicating production-like environment.

Combined, these elements keep pages fast, handle peaks in traffic, and reduce database load.

---

## 7. Security Measures

We take a multi-layered approach to protect user data and system integrity:

- **Authentication & Authorization**
  • Passwordless magic-link or JWT flow.  
  • Only emails in `approved_users` can request magic links.  
  • Role-based checks (admin vs. super-admin) in API routes.
- **Encryption**
  • TLS/HTTPS for all web traffic.  
  • Managed database encrypts data at rest by default.  
- **Environment Variables**
  • Secrets (DB credentials, Twilio keys, JWT secret) live in `.env` and platform secrets manager—not in code.  
- **Input Validation & Sanitization**
  • Strict server-side checks on uploaded files and API payloads.  
  • Use of ORM parameterized queries to avoid SQL injection.  
- **Rate Limiting & Monitoring**
  • Optional rate limiting on login and SMS endpoints to prevent abuse.  
  • Monitoring will alert on spikes in errors or latencies.

---

## 8. Monitoring and Maintenance

To keep our backend healthy and responsive, we use these practices:

- **Logging & Error Tracking**
  • Console logs and structured logs captured by Vercel.  
  • Sentry (or similar) for real-time error alerts and stack traces.  
- **Performance Metrics**
  • Vercel Analytics for request times and traffic patterns.  
  • Database performance insights via managed service dashboards.  
- **Maintenance**
  • Schema migrations with a Drizzle migration tool or SQL scripts stored in repo.  
  • Regular backups and disaster recovery drills on the managed DB.  
  • Automated linting and type checking in CI (ESLint and TypeScript).  

---

## 9. Conclusion and Overall Backend Summary

Our backend is built on a modern, serverless Next.js foundation with a clear feature split and type-safe data layer. It uses PostgreSQL + Drizzle ORM for reliable data storage, Twilio’s SDK for SMS delivery, and a custom magic-link login flow for secure admin access. Hosted on Vercel and a managed Postgres service, it offers high availability, automatic scaling, and minimal operational overhead. With robust security, monitoring, and modular code organization, this setup is ready to power a flexible, performant SMS marketing dashboard that can grow with your needs.

---
**Document Details**
- **Project ID**: a56ebea0-b0ca-4e92-b591-7f735204877f
- **Document ID**: 9e68d927-3455-466c-a5ea-9c562bd98590
- **Type**: custom
- **Custom Type**: backend_structure_document
- **Status**: completed
- **Generated On**: 2025-11-06T07:55:41.644Z
- **Last Updated**: N/A
