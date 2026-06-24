# Innovation Labs

Innovation Labs is a role-based project delivery platform for managing student project requests from the first enquiry through planning, implementation, payment tracking, collaboration, and final delivery. It combines a public marketing and lead-capture site with separate workspaces for students, internal administrators, freelancers, and a super administrator.

The application is built with Next.js and Supabase. Next.js Server Components and Server Actions handle most reads and mutations, while Supabase provides PostgreSQL, authentication, Row Level Security (RLS), Storage, and Realtime subscriptions.

> **Current state:** This repository is a functional application prototype, not a production-ready release. The production build completes, but linting and standalone type-checking currently fail. Some dashboard summaries use mock data, file upload and payment processing are placeholders, and several database/application contracts need to be reconciled. See [Current limitations](#current-limitations) before deploying.

## Contents

- [What the application does](#what-the-application-does)
- [Roles and access](#roles-and-access)
- [Application workflows](#application-workflows)
- [Architecture](#architecture)
- [Technology stack](#technology-stack)
- [Repository structure](#repository-structure)
- [Database model](#database-model)
- [Routes](#routes)
- [Local setup](#local-setup)
- [Authentication and authorization](#authentication-and-authorization)
- [Development commands](#development-commands)
- [Deployment](#deployment)
- [Current limitations](#current-limitations)

## What the application does

### Public website and lead capture

- Marketing homepage with services, featured projects, testimonials, and calls to action.
- Public portfolio, about, and contact pages.
- A validated three-step **Start Project** form.
- Anonymous creation of project leads without first creating an authentication account.
- Contact form submissions stored in Supabase for internal review.

### Lead and project administration

- Lead list and lead-detail views.
- Lead status changes and internal notes.
- Conversion of an approved lead into a student account and project.
- Automatic creation of the default project milestones during conversion.
- Project lists and project workspaces containing milestones, tasks, team assignments, deliverables, quotations, payments, and messages.
- Team assignment and billing controls exposed in the super-admin project view.

### Student workspace

- View projects owned by the signed-in student.
- Review progress, milestones, deliverables, quotations, and recorded payments.
- Open project-specific or aggregate message views.
- Update profile, notification, project, and billing preferences.

### Freelancer workspace

- View assigned projects and assigned tasks.
- Update task status.
- Add deliverable metadata to assigned projects.
- Participate in project chat.
- Manage profile, availability, notification, and work preferences.

### Realtime collaboration

- Project chat listens for new rows in the `messages` table.
- The dashboard notification provider listens for new rows in `notifications`.
- Message sends are optimistically rendered and reverted if Supabase rejects the insert.

## Roles and access

The role is stored on `profiles.role`. Middleware protects the route groups, while Server Actions and PostgreSQL RLS provide additional authorization around data access.

| Role | Primary area | Effective access |
| --- | --- | --- |
| `student` | `/workspace` | Own projects, related messages, milestones, quotations, payments, and student-visible deliverables. |
| `admin` | `/admin` | Internal lead and user management plus project administration. Project workspace helpers require an explicit team assignment for project-detail access. |
| `team_member` | `/admin` | Internal route access and assigned-project collaboration. Some admin-only actions reject this role. |
| `freelancer` | `/freelancer` | Assigned projects, assigned tasks, messages, and deliverables. Financial and lead administration is not exposed in the freelancer UI. |
| `super_admin` | `/super-admin` | Intended global access to projects, leads, team assignment, billing, and platform settings. The checked-in migration history does not yet define this enum value; see [Current limitations](#current-limitations). |

Route middleware redirects an authenticated user to the dashboard associated with their role and sends unauthenticated users to the relevant login page. Authorization is not based on middleware alone: project access is resolved again in `src/lib/actions/workspace-access.ts`, and Supabase RLS is the final database boundary.

## Application workflows

### 1. Public enquiry to lead

1. A visitor opens `/start-project`.
2. React Hook Form and Zod validate contact and project information over three steps.
3. `submitProjectRequest` inserts an anonymous row into `leads` with `requirement_received` status.
4. The UI returns a shortened lead ID as the enquiry reference.
5. No Supabase Auth user is created at this stage.

### 2. Lead review and conversion

1. An internal user reviews leads under `/admin/leads` or `/super-admin/leads`.
2. Status and notes can be updated throughout consultation and quotation.
3. An admin converts an accepted lead with `convertLeadToProject`.
4. The action looks for an existing profile with the lead email. If none exists, it uses the Supabase service-role client to create and confirm a student Auth user and upsert the profile.
5. A project is created and populated with the default milestones from `src/lib/constants.ts`.
6. The lead is marked `approved` and linked to both the student and project.

The conversion currently generates a temporary password and requests a recovery link, but it does not send that link itself. A production implementation must deliver an onboarding or password-reset email securely.

### 3. Project execution

1. Admins assign internal users through `team_assignments`.
2. Assigned users can open the project workspace.
3. Milestones describe the delivery phases, while tasks track actionable work.
4. Chat messages are inserted directly from the browser through the authenticated Supabase client and distributed through Supabase Realtime.
5. Deliverable records distinguish `student` and `internal` visibility.

### 4. Billing and delivery

Quotations and payments are represented in the database and rendered in student and super-admin views. There is currently no payment gateway, webhook, invoice generator, receipt upload, or settlement reconciliation. Payment records are administrative ledger entries only.

## Architecture

```mermaid
flowchart LR
    Browser[Browser] --> Middleware[Next.js middleware]
    Middleware --> AppRouter[App Router pages and layouts]
    AppRouter --> ServerActions[Server Actions]
    AppRouter --> ClientFeatures[Client components]
    ServerActions --> ServerClient[Cookie-aware Supabase client]
    ServerActions --> AdminClient[Service-role client\naccount provisioning and profile fallback]
    ClientFeatures --> BrowserClient[Browser Supabase client]
    BrowserClient --> Realtime[Supabase Realtime]
    ServerClient --> Supabase[(Supabase Auth + PostgreSQL + Storage)]
    AdminClient --> Supabase
    Realtime --> Supabase
    Supabase --> RLS[Row Level Security]
```

### Rendering and data access

- **Server Components** fetch protected page data before rendering.
- **Server Actions** implement lead submission, contact submission, lead conversion, billing, assignments, tasks, deliverables, and settings updates.
- **Client Components** manage forms, optimistic chat state, Realtime subscriptions, dialogs, and interactive settings.
- **Middleware** refreshes Supabase sessions and performs coarse role-based route protection.
- **RLS policies** enforce ownership or assignment checks inside PostgreSQL.

### Supabase clients

| File | Context | Purpose |
| --- | --- | --- |
| `src/lib/supabase/client.ts` | Browser | Auth state, chat, notifications, and Realtime. Uses the public anon key. |
| `src/lib/supabase/server.ts` | Server | Cookie-aware authenticated queries from Server Components and Server Actions. |
| `src/lib/supabase/middleware.ts` | Edge middleware | Refreshes authentication cookies and exposes the current user. |
| `src/lib/supabase/admin.ts` | Server only | Uses the service-role key to create student accounts and bypass RLS during controlled admin flows. |

Never import the admin client into a Client Component or expose `SUPABASE_SERVICE_ROLE_KEY` through a `NEXT_PUBLIC_` variable.

## Technology stack

| Layer | Technology |
| --- | --- |
| Application | Next.js 15 App Router, React 19, TypeScript |
| Database and auth | Supabase PostgreSQL, Supabase Auth, `@supabase/ssr` |
| Realtime and files | Supabase Realtime and Storage |
| Styling | Tailwind CSS 4, shadcn/ui, Base UI |
| Forms and validation | React Hook Form, Zod, Hook Form resolvers |
| UI utilities | Lucide icons, Motion, Sonner, Recharts, date-fns |
| Drag and drop | `@hello-pangea/dnd` |

## Repository structure

```text
innovation-labs/
├── public/
│   └── brand/                       # Logo and brand reference assets
├── scripts/
│   └── create-demo-accounts.js      # Service-role demo account provisioning
├── src/
│   ├── app/
│   │   ├── (public)/                # Marketing pages and public forms
│   │   ├── (workspace)/             # Student workspace
│   │   ├── (admin)/                 # Admin and team-member area
│   │   ├── (freelancer)/            # Freelancer area
│   │   ├── (super-admin)/           # Super-admin area
│   │   └── auth/                    # Login, OAuth, confirmation, and recovery
│   ├── components/
│   │   ├── auth/                    # OAuth controls
│   │   ├── layout/                  # Navigation, sidebars, headers, footer
│   │   ├── marketing/               # Public landing-page sections
│   │   ├── settings/                # Shared settings forms
│   │   ├── shared/                  # Chat, notifications, badges, logo
│   │   ├── super-admin/             # Assignment and billing managers
│   │   ├── ui/                      # shadcn/Base UI primitives
│   │   └── workspace/               # Task and deliverable managers
│   ├── hooks/                       # Client-side auth state
│   ├── lib/
│   │   ├── actions/                 # Business operations and data queries
│   │   ├── auth/                    # Auth actions and authorization helpers
│   │   ├── supabase/                # Browser, server, admin, middleware clients
│   │   ├── constants.ts             # Navigation, statuses, milestones, content
│   │   └── validations.ts           # Zod schemas and inferred form types
│   ├── middleware.ts                # Route protection and session refresh
│   └── types/                       # Application and generated DB types
├── supabase/
│   ├── migrations/                  # Schema, RLS, Storage, tasks, settings
│   └── seed.sql                     # Local/demo seed data
├── .env.example
├── next.config.ts
└── package.json
```

## Database model

The main application entities are:

| Table | Responsibility |
| --- | --- |
| `profiles` | Application identity and role for each Supabase Auth user. |
| `leads` | Anonymous enquiries, contact information, status, notes, and conversion links. |
| `projects` | Student-owned delivery projects, status, progress, category, type, and dates. |
| `milestones` | Ordered project phases. |
| `tasks` | Project work items with status and optional assignee. |
| `team_assignments` | Maps internal users to projects. |
| `messages` | Project chat messages and attachment metadata. |
| `notifications` | Per-user notifications created by database triggers or application flows. |
| `deliverables` | File metadata, version, uploader, and student/internal visibility. |
| `quotations` | Project prices, status, breakdown, notes, and validity. |
| `payments` | Project payment ledger and receipt metadata. |
| `activities` | Project audit/activity events. |
| `contact_messages` | Public contact-form submissions. |
| `user_settings` | Per-user notification, work, project, billing, and availability preferences. |
| `platform_settings` | Singleton JSON configuration record for the organization and platform. |

The schema also defines PostgreSQL enums for project, lead, milestone, quotation, payment, notification, task, and user-role states. `src/types/database.ts` is the generated TypeScript representation of the connected Supabase schema; regenerate it after every schema change.

### Storage buckets

Migration `002_storage_buckets.sql` creates:

- `deliverables` for project output files.
- `message-attachments` for chat attachments.
- `avatars` for profile images.

Storage access is controlled by policies in the same migration and tightened for avatars in migration `010_security_hardening.sql`.

### Migration order

Supabase migrations are timestamp/name ordered. Apply the files under `supabase/migrations/` in lexical order. The actual base schema is `00000000000000_initial_schema.sql`; `001_initial_schema.sql` is currently an empty placeholder. Later migrations refactor leads for anonymous intake, add deliverable visibility and tasks, rename milestone ordering, harden policies, and add settings tables.

## Routes

### Public and authentication

| Route | Purpose |
| --- | --- |
| `/` | Marketing homepage. |
| `/projects` | Hard-coded featured-project portfolio and filters. |
| `/about` | Company and service information. |
| `/contact` | Public contact form. |
| `/start-project` | Public multi-step lead form. |
| `/auth/login` | Login-role selector. |
| `/auth/student-login` | Student email/password and Google login. |
| `/auth/admin-login` | Admin email/password login. |
| `/auth/freelancer-login` | Freelancer email/password login. |
| `/auth/super-admin-login` | Super-admin email/password login. |
| `/auth/callback` | OAuth PKCE exchange, profile initialization, and role redirect. |
| `/auth/confirm` | Email token verification. |
| `/auth/forgot-password` | Password reset request. |
| `/auth/reset-password` | Password update after recovery. |

### Student

| Route | Purpose |
| --- | --- |
| `/workspace` | Student dashboard and project summary. |
| `/workspace/projects` | All owned projects. |
| `/workspace/projects/[id]` | Project overview. |
| `/workspace/projects/[id]/messages` | Project chat. |
| `/workspace/projects/[id]/deliverables` | Student deliverables. |
| `/workspace/projects/[id]/payments` | Project quotations and payment ledger. |
| `/workspace/messages` | Latest conversation from each owned project. |
| `/workspace/payments` | Aggregate quotations and payments. |
| `/workspace/settings` | Student profile and preferences. |

### Admin and team member

| Route | Purpose |
| --- | --- |
| `/admin` | Admin landing dashboard; currently mock-backed. |
| `/admin/leads` and `/admin/leads/[id]` | Lead CRM and conversion. |
| `/admin/projects` and `/admin/projects/[id]` | Assigned projects and workspace. |
| `/admin/messages` | Latest project conversations. |
| `/admin/tasks` | Project task aggregation. |
| `/admin/users` | Platform profiles; action requires the `admin` role. |
| `/admin/settings` | Profile and work preferences. |

### Freelancer

| Route | Purpose |
| --- | --- |
| `/freelancer` | Freelancer landing dashboard; currently mock-backed. |
| `/freelancer/projects` and `/freelancer/projects/[id]` | Assigned projects and workspace. |
| `/freelancer/messages` | Latest assigned-project conversations. |
| `/freelancer/tasks` | Tasks assigned to the freelancer. |
| `/freelancer/settings` | Profile, availability, and preferences. |

### Super admin

| Route | Purpose |
| --- | --- |
| `/super-admin` | Global landing dashboard; currently mock-backed. |
| `/super-admin/leads` and `/super-admin/leads/[id]` | Global lead CRM and conversion. |
| `/super-admin/projects` and `/super-admin/projects/[id]` | All projects, assignments, tasks, deliverables, and billing. |
| `/super-admin/team` | Internal team and assignment counts. |
| `/super-admin/payments` | Aggregate quotation and payment records. |
| `/super-admin/settings` | User and platform settings. |

## Local setup

### Prerequisites

- Node.js 20 LTS or newer.
- npm (the repository includes `package-lock.json`).
- A Supabase project, or the Supabase CLI and Docker for a local Supabase stack.
- Google OAuth credentials only if Google login is required.

### 1. Install dependencies

```bash
cd innovation-labs
npm ci
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Populate `.env.local`:

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Yes | Public application origin, such as `http://localhost:3000`. Used in OAuth and password recovery redirects. |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL. Safe for browser use. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anonymous/publishable key. Safe for browser use when RLS is correctly configured. |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-only service-role key used by OAuth profile fallback and lead conversion. Never expose it to the browser. |
| `ADMIN_EMAIL_ALLOWLIST` | Optional | Comma-separated emails promoted to `admin` after OAuth callback. This variable is used in code but is not yet listed in `.env.example`. |

Example:

```dotenv
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_EMAIL_ALLOWLIST=admin@example.com,owner@example.com
```

### 3. Apply the database schema

For a Supabase project linked through the CLI:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

For a local Supabase stack:

```bash
supabase start
supabase db reset
```

`db reset` recreates the local database, runs all migrations, and then applies `supabase/seed.sql`. Do not run it against data you need to preserve.

If the CLI is unavailable, execute each SQL file in `supabase/migrations/` in lexical order through the Supabase SQL editor. Review the migration/type drift described below before initializing a new production database.

### 4. Configure authentication

In Supabase Authentication:

1. Set the Site URL to the value of `NEXT_PUBLIC_APP_URL`.
2. Add `http://localhost:3000/auth/callback` for local OAuth and email flows.
3. Add the production `/auth/callback` URL before deployment.
4. Enable Google and provide its client credentials if Google login is needed.
5. Add the Supabase OAuth callback URL shown by the provider configuration to the Google Cloud OAuth client.

### 5. Update the image host when using a new Supabase project

`next.config.ts` currently contains the original Supabase project hostname in `images.remotePatterns`. Replace it with the hostname from `NEXT_PUBLIC_SUPABASE_URL` so Next.js Image can render Storage assets from your project.

### 6. Start development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Optional demo accounts

The provisioning script creates fixed demo users with a known development password:

```bash
node scripts/create-demo-accounts.js
```

The script uses `SUPABASE_SERVICE_ROLE_KEY`, creates or finds users, and upserts their profiles. It assigns the special super-admin email the database role `admin`; application code then recognizes that exact email as `super_admin`. Use this script only against disposable local or demo projects, never production.

## Authentication and authorization

### Sign-in methods

- Email/password sign-in is available for all role-specific login screens.
- Student login exposes Google OAuth.
- Email sign-up logic exists as a Server Action, although the current public flow is lead-first and does not expose a general registration page.
- Password recovery uses Supabase recovery email links and `/auth/callback`.

### Defense in depth

1. `src/middleware.ts` refreshes cookies and guards route prefixes.
2. Server Actions use helpers such as `requireAdminRole`, `requireInternalRole`, and `resolveProjectAccess`.
3. Project workspace queries verify student ownership or a `team_assignments` row.
4. Supabase RLS policies restrict reads and writes at the database layer.
5. The service-role client is isolated to server code for operations that intentionally bypass RLS.

When adding a feature, enforce access in both the application action and the corresponding RLS policy. Hiding a button or relying only on middleware is not authorization.

## Development commands

| Command | Purpose | Current result |
| --- | --- | --- |
| `npm run dev` | Start the local Next.js development server. | Available. |
| `npm run build` | Create the production build. | Passes; configuration skips lint and TypeScript validation. |
| `npm run start` | Serve a completed production build. | Available after `npm run build`. |
| `npm run lint` | Run ESLint over the repository. | Currently fails with existing errors and warnings. |
| `npx tsc --noEmit` | Run strict TypeScript validation. | Currently fails with existing component and data-shape errors. |

There is no automated unit, integration, or end-to-end test suite in the repository. Before production work, add tests for authorization, lead conversion, project access, and billing mutations.

## Deployment

Vercel is the natural deployment target for this Next.js application:

1. Import the repository and select `innovation-labs` as the project root if deploying from the parent directory.
2. Add all required environment variables for Production, Preview, and Development as appropriate.
3. Update Supabase Site URL and redirect URLs for the deployed domain.
4. Update the allowed Supabase Storage hostname in `next.config.ts`.
5. Apply and verify all database migrations before directing traffic to the deployment.
6. Confirm RLS policies with separate student, internal, freelancer, and administrator accounts.
7. Replace all demo credentials and remove the hard-coded super-admin email shortcut.

Because `next.config.ts` sets `typescript.ignoreBuildErrors` and `eslint.ignoreDuringBuilds`, a green Vercel build does not currently prove the code passes static checks.

## Current limitations

These findings are based on the checked-in source and should be treated as required hardening work rather than future feature ideas.

### Database and type drift

- `src/types/database.ts` includes `super_admin` in `user_role`, but `00000000000000_initial_schema.sql` creates the enum without it and no later migration adds it. A newly migrated database therefore cannot store a real `super_admin` profile.
- The current workaround treats `superadmin@innovationlabs.demo` as a super admin in middleware and selected access helpers while its stored role remains `admin`. This is demo-only behavior and is not consistently recognized by RLS.
- The platform-settings update policy requires a stored `super_admin` role, so it cannot succeed on a fresh database created only from these migrations.
- Generated database types should be regenerated from the schema after the migrations are corrected.

### Mutations that do not match the schema

- `createQuotation` writes status `pending`, but the checked-in quotation enum defines `draft`, `sent`, `approved`, `rejected`, and `revised`.
- `addPayment` writes a `method` field that is absent from the base migration and does not supply the required `payment_type` field.
- `assignUserToProject` does not supply the `role` column that the base `team_assignments` migration marks `NOT NULL`.
- These billing and assignment operations can fail until the schema and actions are made consistent.

### Incomplete product features

- Admin, freelancer, and super-admin landing dashboards use in-file mock objects. The detailed lists and project pages query Supabase, but the summary metrics do not.
- Deliverable creation records a generated `https://example.com/storage/...` URL instead of uploading bytes to Supabase Storage.
- The workspace access layer filters student deliverables using `student_visible`, while migration `007` stores `student` or `internal`; this can hide all deliverables from students.
- Message attachments are disabled in the UI even though an attachment bucket and database field exist.
- Billing is a ledger UI only; there is no payment provider integration.
- Lead conversion generates a recovery link without sending it to the student.
- Marketing projects, testimonials, and some company data are constants rather than CMS/database content.

### Quality and operational gaps

- ESLint currently reports 85 errors and 19 warnings.
- Strict TypeScript checking currently reports multiple errors, including component API mismatches and project query result typing.
- Production builds pass only because lint and type checks are disabled in `next.config.ts`.
- No automated test suite or CI workflow is included.
- The Supabase Storage image hostname is hard-coded to one project.
- The demo account script relies on fixed credentials and a hard-coded super-admin email.

Address these items before treating the platform as production-ready, particularly the enum/RLS mismatch, schema-invalid mutations, placeholder file handling, and disabled build checks.
