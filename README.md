# Future By Design

Future By Design is a full-stack event registration website for a women's leadership forum at Beirut Arab University. It includes a public event website, speaker showcase, student guide, registration workflow, email confirmation flow, ticket email flow, and a protected admin dashboard for managing attendees.

**Live site:** [https://futurebydesignforum.com](https://futurebydesignforum.com)

## Screenshots

### Home Page

![Future By Design home page](docs/screenshots/home.png)

### Speakers

![Speaker card on mobile](docs/screenshots/speakers-mobile.png)

### Registration Form

![Registration form](docs/screenshots/registration.png)

## Architecture Diagram

```mermaid
flowchart TD
    User[User Browser] --> UI[Next.js App Router]

    UI --> PublicPages[Public Event Pages]
    UI --> RegisterForm[Registration Form]
    UI --> ConfirmPage[Confirmation Page]
    UI --> AdminDashboard[Admin Dashboard]

    RegisterForm --> RegisterAPI[/api/register/]
    RegisterForm --> CheckAPI[/api/check-registration/]
    RegisterForm --> ResendAPI[/api/resend-confirmation/]
    ConfirmPage --> ConfirmAPI[/api/confirm-registration/]

    AdminDashboard --> AdminLogin[/api/admin-login/]
    AdminDashboard --> AdminLogout[/api/admin-logout/]
    AdminDashboard --> AdminAdd[/api/admin-add/]
    AdminDashboard --> AdminConfirm[/api/admin-confirm/]
    AdminDashboard --> TicketAPI[/api/admin-resend-ticket/]

    RegisterAPI --> Supabase[(Supabase Database)]
    CheckAPI --> Supabase
    ResendAPI --> Supabase
    ConfirmAPI --> Supabase
    AdminAdd --> Supabase
    AdminConfirm --> Supabase
    TicketAPI --> Supabase

    RegisterAPI --> Email[Resend Email Service]
    ResendAPI --> Email
    TicketAPI --> Email

    Supabase --> Registrations[registrations table]
    Supabase --> EmailJobs[email_jobs table]
```

## Database Schema

The application uses Supabase as the database layer. The code expects these main tables:

### `registrations`

| Column | Purpose |
| --- | --- |
| `id` | Unique registration id |
| `full_name` | Attendee name |
| `email` | Attendee email address; used for duplicate checks and confirmation |
| `phone` | Attendee phone number |
| `department` | Faculty or department |
| `year` | Student year, graduation year, academic title, or category |
| `role` | Student, Alumni, BAU Faculty & Staff, Guest, or Other |
| `status` | Registration state, usually `pending` or `confirmed` |
| `confirmation_token` | One-time token used by the confirmation link |
| `confirmation_expires_at` | Expiration timestamp for the confirmation token |
| `confirmed_at` | Timestamp set when registration is confirmed |
| `ticket_sent` | Tracks whether the attendee ticket email has been sent |
| `attendance` | Tracks whether the attendee checked in at the event |
| `created_at` | Registration creation timestamp |

### `email_jobs`

| Column | Purpose |
| --- | --- |
| `id` | Unique email job id |
| `type` | Job type, currently confirmation email jobs |
| `registration_id` | Related registration id |
| `email` | Recipient email address |
| `full_name` | Recipient name |
| `confirmation_token` | Token used to build the confirmation link |
| `status` | Job state such as `pending`, `processing`, `sent`, or `failed` |
| `attempts` | Number of delivery attempts |
| `last_error` | Most recent email delivery error |
| `sent_at` | Timestamp set after a successful send |
| `created_at` | Job creation timestamp |

## Authentication Flow

```mermaid
sequenceDiagram
    participant Admin
    participant Login as /admin
    participant API as /api/admin-login
    participant Cookie as HttpOnly admin-auth cookie
    participant Dashboard as Admin Dashboard

    Admin->>Login: Enters admin password
    Login->>API: Sends password
    API->>API: Compares with ADMIN_PASSWORD
    API->>Cookie: Creates signed 6-hour session cookie
    Cookie->>Dashboard: Authorizes protected admin requests
    Admin->>API: Logs out through /api/admin-logout
    API->>Cookie: Clears session cookie
```

Admin authentication is intentionally server-side. The dashboard checks the signed `admin-auth` cookie with `isAdminAuthorized()`, and the cookie is `HttpOnly`, `sameSite: "lax"`, and secure in production.

## Admin Dashboard

The admin dashboard provides an operational view of event registrations:

- Shows total, confirmed, and pending registration counts.
- Groups attendees by faculty and year/category.
- Lists all registrations in a searchable and filterable table.
- Allows admins to manually confirm attendees.
- Allows admins to send ticket emails to confirmed attendees.
- Allows admins to mark attendees as attended or not attended.
- Exports filtered registration data to Excel.
- Protects admin actions behind the same signed admin session.

## Registration And Email Flow

```mermaid
sequenceDiagram
    participant User
    participant Form as Registration Form
    participant API as /api/register
    participant DB as Supabase
    participant Email as Resend
    participant Confirm as Confirmation Page

    User->>Form: Submits registration details
    Form->>API: Sends form data
    API->>DB: Creates pending registration with token
    API->>Email: Sends confirmation email
    User->>Confirm: Opens confirmation link
    Confirm->>DB: Verifies token and registration
    User->>Confirm: Clicks Confirm Registration
    Confirm->>DB: Marks registration as confirmed
```

Confirmation and ticket messages tell attendees to check their junk or spam folder if emails are not visible in their inbox.

## Problems Solved

- Replaced manual event signups with a structured online registration workflow.
- Prevented duplicate registrations by checking email addresses.
- Added email confirmation so registrations can be verified before tickets are sent.
- Added resend behavior for users who miss or lose confirmation emails.
- Added admin tools for confirming attendees, sending tickets, filtering records, and exporting Excel files.
- Added rate limiting around public email-related endpoints.
- Improved project professionalism with a clear architecture diagram, organized helper folders, cleaned unused files, and project-specific README documentation.

## Project Structure

```text
app/
  page.tsx                  Public event website
  admin/page.tsx            Protected admin dashboard
  confirm/page.tsx          Registration confirmation page
  api/                      Server-side API routes

components/                 Reusable UI and dashboard components

lib/
  auth/                     Admin session helpers
  db/                       Supabase server client
  email/                    Resend delivery and email job helpers
  security/                 Rate limiting utilities

public/images/              Site, logo, speaker, and event assets

docs/screenshots/           README screenshots
```

## Environment Variables

```text
NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
RESEND_API_KEY
ADMIN_PASSWORD
ADMIN_SESSION_SECRET
```

## Getting Started

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

```bash
npm run dev      # Start the local development server
npm run build    # Create a production build
npm run start    # Start the production server
npm run lint     # Run ESLint
```

## Deployment

The project is deployed through Vercel from the `main` branch.

Production URL: [https://futurebydesignforum.com](https://futurebydesignforum.com)

## Repository Cleanup

The repository has been cleaned and organized for professional review:

- Removed unused starter assets and duplicate image formats.
- Removed unused components and unused helper files.
- Kept generated folders such as `.next/` and TypeScript build info out of the repo.
- Organized shared server helpers by responsibility under `lib/auth`, `lib/db`, `lib/email`, and `lib/security`.
- Added README screenshots and documentation for architecture, database schema, authentication, admin behavior, deployment, and solved problems.
