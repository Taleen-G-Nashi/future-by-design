# Future By Design

Full-stack event registration and ticketing platform built for a university-scale women's leadership event at LAU.

**Live site:** [https://futurebydesignforum.com](https://futurebydesignforum.com)

## Tech Stack

- Next.js
- Supabase / PostgreSQL
- JavaScript
- QR-based check-in
- Email automation

## Screenshots

### Home Page

![Future By Design home page](docs/screenshots/home.png)

### Speakers

![Speaker card on mobile](docs/screenshots/speakers-mobile.png)

### Registration Form

![Registration form](docs/screenshots/registration.png)

## Architecture

The platform consists of a Next.js frontend connected to a Supabase PostgreSQL backend. Users register through a form that writes their details to the registrations table with a status of pending. On submission, an automated email confirmation is triggered containing a unique QR code tied to their registration ID. An admin dashboard queries the database to display registration status across all attendees. On event day, QR codes are scanned to update each record to checked_in status, providing real-time attendance tracking. Production issues debugged included: email delivery failures caused by SMTP rate limiting, registration state not updating on confirmation link click due to a race condition in the status update function, and duplicate registration entries caused by missing unique constraint on the email column.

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
    AdminDashboard --> AttendanceAPI[/api/admin-attendance/]
    AdminDashboard --> TicketAPI[/api/admin-resend-ticket/]

    RegisterAPI --> Supabase[(Supabase PostgreSQL)]
    CheckAPI --> Supabase
    ResendAPI --> Supabase
    ConfirmAPI --> Supabase
    AdminAdd --> Supabase
    AdminConfirm --> Supabase
    AttendanceAPI --> Supabase
    TicketAPI --> Supabase

    RegisterAPI --> Email[Email Automation]
    ResendAPI --> Email
    TicketAPI --> Email

    Supabase --> Registrations[registrations table]
    Supabase --> EmailJobs[email_jobs table]
```

## Database Schema

The application uses Supabase as the database layer. The main tables are:

### `registrations`

| Column | Purpose |
| --- | --- |
| `id` | Unique registration ID used to identify each attendee and tie tickets or QR codes to one record |
| `full_name` | Attendee name |
| `email` | Attendee email address used for duplicate checks, confirmation links, and ticket delivery |
| `phone` | Attendee phone number |
| `department` | Faculty, department, or affiliation |
| `year` | Student year, graduation year, academic title, or category |
| `role` | Attendee type, such as Student, Alumni, Faculty & Staff, Guest, or Other |
| `status` | Registration state, such as `pending`, `confirmed`, or checked-in event status |
| `confirmation_token` | One-time token used by the email confirmation link |
| `confirmation_expires_at` | Expiration timestamp for the confirmation token |
| `confirmed_at` | Timestamp set when the attendee confirms registration |
| `ticket_sent` | Boolean flag showing whether the ticket email has been sent |
| `attendance` | Boolean flag showing whether the attendee checked in at the event |
| `created_at` | Registration creation timestamp |

### `email_jobs`

| Column | Purpose |
| --- | --- |
| `id` | Unique email job ID |
| `type` | Email job type, such as confirmation email |
| `registration_id` | Related registration record |
| `email` | Recipient email address |
| `full_name` | Recipient name |
| `confirmation_token` | Token used to build the confirmation link |
| `status` | Job state such as `pending`, `processing`, `sent`, or `failed` |
| `attempts` | Number of delivery attempts |
| `last_error` | Most recent email delivery error |
| `sent_at` | Timestamp set after successful delivery |
| `created_at` | Job creation timestamp |

## Authentication Flow

Registration, confirmation, and QR check-in happen in sequence:

1. A user submits the public registration form with name, email, phone, department, year, and role.
2. The `/api/register` route validates the request, checks for duplicate email addresses, creates a `registrations` record with `status = pending`, and generates a `confirmation_token`.
3. The email automation layer sends a confirmation email with a confirmation link and QR-based ticket data tied to the registration ID.
4. The attendee opens the confirmation link, and `/api/confirm-registration` verifies the token, updates the record to `status = confirmed`, clears the token, and stores `confirmed_at`.
5. The admin dashboard reads live registration data from Supabase and shows pending, confirmed, ticket-sent, and attendance states.
6. On event day, the attendee's QR code is scanned, and the admin check-in flow updates the matching record's attendance state so the dashboard reflects real-time check-in status.

Admin authentication is server-side. The dashboard checks a signed `admin-auth` cookie with `isAdminAuthorized()`, and the cookie is `HttpOnly`, `sameSite: "lax"`, and secure in production.

## Production Issues Solved

- Debugged email delivery failures caused by provider rate limits and missing retry visibility by adding email job tracking, resend behavior, and clearer error handling around email endpoints.
- Fixed registration state errors where users with existing pending or confirmed registrations could be routed into the wrong flow by checking registration status before creating new records.
- Resolved confirmation link issues by validating tokens, handling expired links, refreshing confirmation tokens on resend, and gracefully redirecting already-confirmed attendees.

## Admin Dashboard

The admin dashboard provides an operational view of event registrations:

- Shows total, confirmed, and pending registration counts.
- Groups attendees by faculty and year/category.
- Lists all registrations in a searchable and filterable table.
- Allows admins to manually confirm attendees.
- Allows admins to send ticket emails to confirmed attendees.
- Allows admins to mark attendees as attended or not attended.
- Exports filtered registration data to Excel.
- Protects admin actions behind the signed admin session.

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
  email/                    Email delivery and email job helpers
  security/                 Rate limiting utilities
  ticket/                   Ticket image generation helpers

public/images/              Site, logo, speaker, and event assets

docs/screenshots/           README screenshots
```

## Environment Variables

Create a `.env.local` file with the following values:

```text
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
ADMIN_PASSWORD=
ADMIN_SESSION_SECRET=
```

## How To Run Locally

Clone the repository, install dependencies, configure environment variables, and start the local development server:

```bash
git clone <repository-url>
cd future-by-design
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To create a production build locally:

```bash
npm run build
npm run start
```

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
