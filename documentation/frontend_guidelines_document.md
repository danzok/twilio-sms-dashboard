# Frontend Guidelines Document

# Frontend Guideline Document

This document outlines the frontend architecture, design principles, and technologies used in the `twilio-sms-dashboard` project. It’s written in everyday language so that anyone—technical or not—can understand how the frontend is built, why certain choices were made, and how to keep everything consistent going forward.

---

## 1. Frontend Architecture

### Overview
- **Framework**: Next.js (App Router) with TypeScript.  
- **UI Library**: shadcn/ui (built on Radix primitives)  
- **Styling**: Tailwind CSS v4  

### Why This Architecture?
- **Scalability**:  
  - Next.js App Router gives us file-based routing and nested layouts out of the box. It’s easy to add new pages under `/app/dashboard/` without touching a central router file.  
  - TypeScript everywhere (components, API routes, database calls) helps catch errors early and scales well as the codebase grows.

- **Maintainability**:  
  - Component-based structure (React + shadcn/ui) means each piece—buttons, tables, forms—lives in its own file. Teams can work on different components without collisions.  
  - Drizzle ORM on the backend provides type-safe database schemas and queries, so frontend types align with database types.

- **Performance**:  
  - Server Components in Next.js let us fetch data (customers, campaigns) on the server and send minimal HTML to the client.  
  - Built-in image and asset optimization from Next.js.

---

## 2. Design Principles

1. **Usability**  
   - Keep forms simple: single-column layouts, clear labels, inline validation messages.  
   - Use recognizable icons and consistent button styles (primary, secondary, danger).

2. **Accessibility**  
   - All interactive elements have accessible labels (aria-attributes via shadcn/ui).  
   - Color choices meet WCAG AA contrast ratios.  
   - Keyboard navigation supported throughout (focus rings, logical tab order).

3. **Responsiveness**  
   - Layouts adapt from mobile to desktop using Tailwind’s responsive utilities (`sm:`, `md:`, `lg:`).  
   - Sidebar collapses on narrower viewports; mobile menu opens with a hamburger button.

4. **Consistency**  
   - Reuse shadcn/ui components for forms, tables, modals, and toasts.  
   - Follow the same spacing, typography, and color rules across pages.

---

## 3. Styling and Theming

### Styling Approach
- **Methodology**: Utility-first with Tailwind CSS. We avoid custom CSS files; instead, we use Tailwind classes for margin, padding, colors, etc.  
- **Custom Utilities**: Defined in `tailwind.config.ts` for brand colors and shared spacing values.  
- **Pre-processor**: Not required—Tailwind handles everything we need.

### Theming
- **Light & Dark Mode**: Controlled via Tailwind’s `dark:` variant.  
- **Preference Detection**: On page load, we read system preference and store user choice in `localStorage`.  
- **Trigger**: A theme toggle button in the header updates the HTML `class` between `light` and `dark`.

### Visual Style
- **Style**: Flat, modern design—no heavy shadows or skeuomorphism. Clean edges, clear typography.
- **Color Palette** (example values in `tailwind.config.ts`):
  - Primary: `#3B82F6` (blue-500)
  - Secondary: `#10B981` (green-500)
  - Accent: `#F59E0B` (amber-500)
  - Background Light: `#FFFFFF`
  - Background Dark: `#1F2937` (gray-800)
  - Text Light: `#111827` (gray-900)
  - Text Dark: `#F9FAFB` (gray-50)
  - Error: `#EF4444` (red-500)

### Typography
- **Font Family**: Inter, a modern sans-serif. Imported via Google Fonts in `_app.tsx` or `layout.tsx`.  
- **Sizing**: Use Tailwind’s scale (`text-sm`, `text-base`, `text-lg`) consistently.

---

## 4. Component Structure

### Organization
- **`components/ui/`**: Houses shared, generic components from shadcn/ui (buttons, inputs, tables, modals).  
- **`components/custom/`**: Holds project-specific components like `SidebarNav.tsx`, `CustomerUploadForm.tsx`, `CampaignForm.tsx`.

### Reusability
- Each component has a clear API (props interface) so it can be dropped into multiple pages.  
- Naming convention: PascalCase for components, file name matches component name.

### Why Component-Based Architecture?
- Breaks UI into small, testable parts.  
- Encourages reuse and prevents duplicated code.  
- Makes it easy to update styling or behavior in one place.

---

## 5. State Management

### Approach
- **Server Data**: Fetched in Next.js server components or API routes—no global store needed for read-only data.
- **Local UI State**: Managed with React’s `useState` and `useEffect` (e.g., form inputs, toggle states).  
- **Cross-Component State**: Minimal. We use React Context for theme (light/dark) and authentication status.

### Why No Redux?
- The app’s data flow is straightforward: authenticated user → dashboard pages → form submission → API call.  
- React Context plus Next.js server data fetching covers our needs without added complexity.

---

## 6. Routing and Navigation

### File-Based Routing (Next.js App Router)
- **Public Routes**:
  - `/sign-in` – email-only login page.

- **Protected Dashboard (`/dashboard`)**:
  - Nested under `/app/dashboard/layout.tsx`, which enforces authentication.  
  - Subroutes:
    - `/dashboard/customers`
    - `/dashboard/campaigns`
    - `/dashboard/admin`

### Sidebar Navigation
- A `SidebarNav.tsx` component lists the three tabs and highlights the active route.  
- On mobile, a hamburger menu toggles the sidebar slide-in panel.

---

## 7. Performance Optimization

1. **Server Components & Data Fetching**  
   - Fetch heavy data on the server to send minimal JS to the client.  

2. **Code Splitting & Dynamic Imports**  
   - Use `next/dynamic` to lazy-load large components (e.g., CSV parser, chart libraries).  

3. **Asset Optimization**  
   - Next.js handles image optimization (`<Image>` component).  
   - Tailwind CSS is purged in production to remove unused CSS.

4. **Caching & CDN**  
   - Leverage Next.js built-in caching headers for static assets.  

---

## 8. Testing and Quality Assurance

### Linting & Formatting
- **ESLint** with recommended Next.js and TypeScript rules.  
- **Prettier** for consistent code formatting.

### Unit Tests
- **Jest** + **React Testing Library** for components:
  - Test form validation, button clicks, rendering states (loading, error, success).

### Integration & API Tests
- **Supertest** (or similar) to test API routes in isolation (CSV upload, Twilio send).  
- Mock Drizzle ORM and Twilio SDK calls.

### End-to-End (E2E)
- **Cypress** for critical flows:
  - Sign-in flow with magic link.  
  - CSV upload and customer table rendering.  
  - Campaign creation and history page.

### Documentation
- JSDoc/TSDoc comments on complex utilities:
  - CSV parsing service.  
  - Twilio integration module.  
  - Custom authentication logic.

---

## 9. Conclusion and Overall Frontend Summary

We’ve chosen a modern, maintainable setup for the `twilio-sms-dashboard`:
- **Next.js + TypeScript** for performance and type safety.  
- **Tailwind CSS + shadcn/ui** for a clean, consistent UI.  
- **Component-based architecture** for reusability and ease of updates.  
- **Simple state management** using React features and server components.  
- **Robust testing** at unit, integration, and E2E levels.

This combination ensures that anyone—whether they’re adding a new feature or fixing a bug—can quickly understand the codebase, follow established patterns, and maintain a high level of consistency across the application. The result is a responsive, accessible, and performant frontend that aligns perfectly with our goal of delivering a secure, admin-controlled SMS marketing dashboard.

---
**Document Details**
- **Project ID**: a56ebea0-b0ca-4e92-b591-7f735204877f
- **Document ID**: b4ce5786-7377-4e07-b799-d19ef73bbebb
- **Type**: custom
- **Custom Type**: frontend_guidelines_document
- **Status**: completed
- **Generated On**: 2025-11-06T07:54:33.202Z
- **Last Updated**: N/A
