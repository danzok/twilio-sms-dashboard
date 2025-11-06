# Security Guideline Document

# Security Guidelines for Twilio SMS Dashboard

This document provides security-by-design recommendations tailored to the `danzok/twilio-sms-dashboard` project. It maps core security principles to the specific technologies, features, and workflows in your application.

---

## 1. Authentication & Access Control

### 1.1 Passwordless, Email-Only Login
- **Approved Users Table**: Maintain an `approved_users` table in PostgreSQL with a unique, indexed email field. Only emails in this table can initiate the login flow.  
- **Magic Link / JWT Generation**:
  - Generate cryptographically secure, single-use tokens (e.g., JWT signed with a strong secret, RS256 or HS256).  
  - Include a short expiration time (e.g., 10–15 minutes) and record token issuance in the database to prevent reuse.  
- **Email Delivery**:
  - Use a vetted email provider (e.g., SendGrid, Amazon SES) with TLS enforcement.  
  - Avoid exposing internal URLs in the email. Use a link with a one-time token parameter.  
- **Session Management**:
  - After token verification, establish a server-side session (e.g., HTTP-only, Secure cookies with `SameSite=Strict`).  
  - Enforce idle timeouts (e.g., 30 minutes) and absolute timeouts (e.g., 8 hours).  
  - Provide explicit logout to invalidate the session on the server and client.

### 1.2 Role-Based Access Control (RBAC)
- **Define Roles**: e.g., `super-admin`, `admin`.  
- **Enforce Server-Side Checks**: Annotate API routes and server components with role checks. Reject unauthorized access with `403 Forbidden`.  
- **Least Privilege**: Only `super-admin` can manage `approved_users`. Other actions (upload customers, send campaigns) require `admin`.

---

## 2. Input Handling & Processing

### 2.1 CSV/Excel Uploads (Customer Data)
- **File Validation**:
  - Accept only CSV or Excel MIME types. Reject large files (e.g., > 10 MB).  
  - Scan for BOMs, control characters, and malformed rows.  
- **Parsing & Sanitization**:
  - Use a library like PapaParse in a sandboxed server function.  
  - Validate each record:
    - **Phone Number**: E.164 format regex check.  
    - **State**: Against an allow-list of U.S. state codes.  
    - **Tags**: Alphanumeric, length limits.  
  - Reject or quarantine invalid rows, returning a CSV of errors.  
- **Database Insertion**:
  - Use parameterized Drizzle ORM queries.  
  - Enforce unique constraint on phone number to prevent duplicates.  
  - Wrap batch inserts in transactions; roll back on fatal errors.

### 2.2 Campaign Form Inputs
- **Message Body**:
  - Enforce maximum length (e.g., 160–1600 characters depending on segmenting).  
  - Sanitize against control sequences that could break logs.  
- **State Selection**:
  - Populate dropdown via server-side enumeration of `customers.state`.  
  - Validate incoming state codes against known list.

---

## 3. Data Protection & Privacy

### 3.1 Encryption & Secrets
- **In Transit**: Enforce HTTPS (TLS 1.2+) for all Next.js routes and WebSocket connections.  
- **At Rest**:
  - Rely on PostgreSQL encryption-at-rest features on the production database host.  
  - Do not log PII (phone numbers, emails) in plaintext.  
- **Secrets Management**:
  - Store Twilio credentials, JWT secrets, and database URL in a secrets manager (e.g., AWS Secrets Manager) or environment variables injected at runtime.  
  - Avoid `.env` files in source control. Use a CI/CD secrets vault integration.

### 3.2 Logging & Monitoring
- **Audit Logs**:
  - Record admin actions: user approvals, CSV uploads, campaigns sent.  
  - Include timestamp, admin ID, and summary of action (e.g., number of recipients).  
- **Error Handling**:
  - Mask internal error details in API responses, returning generic error codes (`400 Bad Request`, `500 Internal Server Error`).  
  - Log stack traces and sensitive details to a secured log store with restricted access.

---

## 4. API & Service Security

### 4.1 Next.js API Routes
- **Method Enforcement**: Use explicit HTTP methods (`POST` for uploads and send actions, `GET` for lists).  
- **Rate Limiting**:
  - Apply per-admin rate limits on `/api/twilio/send-sms` (e.g., 1 request per second) to prevent accidental bulk spamming and DOS.  
- **CORS**:
  - Restrict `Access-Control-Allow-Origin` to your dashboard domain.  
  - Allow only required headers and methods.

### 4.2 Twilio Integration
- **Credentials**: Use scoped API keys with the least privilege (e.g., messaging service only).  
- **Request Signing**: If you implement webhooks (e.g., SMS status callbacks), validate Twilio signature header to ensure authenticity.  
- **Error Handling**: Parse Twilio errors (rate limit, invalid numbers) and surface sanitized messages to the admin UI.

---

## 5. Web Application Security Hygiene

### 5.1 CSRF Protection
- Use NextAuth’s built-in CSRF tokens (or custom synchronizer tokens) for all POST endpoints.  
- Reject requests missing valid CSRF tokens with `403`.

### 5.2 Security Headers
- **Content-Security-Policy**: Restrict sources for scripts, styles, and frames.  
- **Strict-Transport-Security**: `max-age=63072000; includeSubDomains; preload`.  
- **X-Content-Type-Options**: `nosniff`.  
- **X-Frame-Options**: `DENY` to prevent clickjacking.

### 5.3 Secure Cookies
- All auth and session cookies must have `HttpOnly`, `Secure`, and `SameSite=Strict`.

---

## 6. Infrastructure & Configuration Management

- **Docker Hardening**:
  - Run the PostgreSQL container with a non-root user.  
  - Mount volumes with `:ro` where possible.  
- **Kubernetes / Orchestration** (if applicable):
  - Use network policies to restrict pod-to-pod communication.  
  - Enable Pod Security Standards (e.g., disallow privileged containers).
- **Environment Segregation**:
  - Separate development, staging, and production configurations.  
  - Enforce stricter logging and monitoring in production.

---

## 7. Dependency Management

- **Lockfiles**: Commit `package-lock.json` or `yarn.lock` to pin versions.  
- **Vulnerability Scanning**:
  - Integrate SCA tools (e.g., Dependabot, Snyk) to alert on CVEs.  
  - Periodically review transitive dependencies (e.g., Papaparse, Twilio SDK).  
- **Minimal Footprint**:
  - Only install necessary client-side and server-side packages.  
  - Remove unused shadcn/ui components and other templates.

---

By following these guidelines, your Twilio SMS Dashboard will maintain a strong security posture across authentication, data handling, API integrations, and infrastructure. Always perform regular security reviews, update dependencies, and conduct penetration testing on critical paths (e.g., login, SMS sending).

---
**Document Details**
- **Project ID**: a56ebea0-b0ca-4e92-b591-7f735204877f
- **Document ID**: 88e07b40-489a-4667-9636-d995731938b5
- **Type**: custom
- **Custom Type**: security_guideline_document
- **Status**: completed
- **Generated On**: 2025-11-06T07:54:11.705Z
- **Last Updated**: N/A
