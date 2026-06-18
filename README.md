# Future By Design

Future By Design is a full-stack event registration website built with Next.js. It provides a public event page, registration and confirmation workflows, an admin dashboard, Supabase-backed registration storage, and Resend-powered transactional emails.

## Architecture

```mermaid
flowchart TD
    User[User Browser] --> UI[Next.js App Router]

    UI --> PublicPages[Public Event Pages]
    UI --> RegisterForm[Registration Form]
    UI --> AdminDashboard[Admin Dashboard]

    RegisterForm --> RegisterAPI[/api/register/]
    RegisterForm --> ResendAPI[/api/resend-confirmation/]
    RegisterForm --> ConfirmAPI[/api/confirm-registration/]

    AdminDashboard --> AdminLogin[/api/admin-login/]
    AdminDashboard --> AdminAdd[/api/admin-add/]
    AdminDashboard --> AdminConfirm[/api/admin-confirm/]
    AdminDashboard --> TicketAPI[/api/admin-resend-ticket/]

    RegisterAPI --> Supabase[(Supabase Database)]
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

## Project Structure

```text
app/
  page.tsx                  Public event website
  admin/page.tsx            Admin dashboard
  confirm/page.tsx          Registration confirmation page
  api/                      Server-side API routes

components/                 Reusable UI components

lib/
  auth/                     Admin session helpers
  db/                       Supabase server client
  email/                    Email delivery and email job helpers
  security/                 Request protection utilities

public/images/              Site and event assets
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

This project is deployed through Vercel from the main branch.
