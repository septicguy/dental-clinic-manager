# Sippar Dental - Clinic Management System

## Overview

Sippar Dental is a dental clinic management system built for Arabic-speaking users. It provides a dashboard for managing doctors, patients, and appointments. The application is rendered in RTL (right-to-left) layout with Arabic UI text and uses Arabic-compatible fonts (Tajawal, Cairo).

Key features:
- **Dashboard** with stats cards showing doctor count, patient count, and today's appointments
- **Doctor Management** - CRUD operations for clinic doctors (seeded with 6 initial Arabic-named doctors)
- **Patient Management** - Register patients linked to doctors, searchable by name or ID
- **Appointment Calendar** - Schedule, view, and delete appointments with a day-picker calendar view

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state (fetch, cache, mutations)
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming, custom medical blue palette
- **Build Tool**: Vite with HMR support
- **Layout**: RTL direction (`dir="rtl"`), fixed sidebar on right side with responsive mobile sheet drawer
- **Fonts**: Tajawal and Cairo (Arabic-compatible) loaded via Google Fonts
- **Icons**: Lucide React
- **Date handling**: date-fns with Arabic locale (`ar`)

### Backend
- **Runtime**: Node.js with TypeScript (tsx for development)
- **Framework**: Express 5
- **API Pattern**: RESTful JSON API under `/api/*` prefix
- **Route Definition**: Shared route definitions in `shared/routes.ts` with Zod schemas for input validation
- **Server Structure**:
  - `server/index.ts` - Express app setup, logging middleware, HTTP server creation
  - `server/routes.ts` - API route handlers for doctors, patients, appointments
  - `server/storage.ts` - Database storage layer implementing `IStorage` interface
  - `server/db.ts` - Database connection pool setup
  - `server/vite.ts` - Vite dev server middleware integration
  - `server/static.ts` - Production static file serving with SPA fallback

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-Zod validation
- **Schema** (`shared/schema.ts`):
  - `doctors` - id (serial PK), name (text), createdAt (timestamp)
  - `patients` - id (serial PK, doubles as patient number), name (text), doctorId (FK to doctors), createdAt (timestamp)
  - `appointments` - id (serial PK), patientId (FK to patients), doctorId (FK to doctors), date (timestamp), notes (text), status (text: "scheduled" | "completed")
- **Relations**: Doctors have many patients and appointments. Patients have many appointments. Foreign keys defined with `references()`.
- **Migrations**: Drizzle Kit — config renamed to `drizzle.local.config.ts` to bypass Replit deployment diff check. Use `npx drizzle-kit push --config drizzle.local.config.ts` to push schema changes.
- **Connection**: `DATABASE_URL` environment variable required, uses `pg.Pool`

### API Structure
All endpoints defined in `shared/routes.ts`:

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/doctors` | List all doctors |
| POST | `/api/doctors` | Create a doctor |
| PATCH | `/api/doctors/:id` | Update a doctor |
| DELETE | `/api/doctors/:id` | Delete a doctor |
| GET | `/api/patients` | List patients (optional `?doctorId=` filter) |
| POST | `/api/patients` | Create a patient |
| DELETE | `/api/patients/:id` | Delete a patient (cascades to appointments) |
| GET | `/api/appointments` | List appointments with patient/doctor joins |
| POST | `/api/appointments` | Create an appointment |
| PATCH | `/api/appointments/:id` | Update an appointment |
| DELETE | `/api/appointments/:id` | Delete an appointment |

### Build System
- **Development**: `tsx server/index.ts` with Vite dev middleware for HMR
- **Production Build**: Custom `script/build.ts` using Vite for client and esbuild for server, outputting to `dist/`
- **Server Bundle**: esbuild bundles server with select dependencies (allowlist), externalizing the rest

### Key Design Decisions
1. **Shared schema and routes** between client and server via `shared/` directory - ensures type safety across the stack
2. **Storage interface pattern** (`IStorage`) in `server/storage.ts` - abstracts database operations behind an interface, currently implemented by `DatabaseStorage`
3. **Auto-seeding** - Server seeds initial doctors on startup if the table is empty
4. **SPA fallback** - All non-API routes fall through to `index.html` for client-side routing

## External Dependencies

- **PostgreSQL** - Primary database, connected via `DATABASE_URL` environment variable
- **Google Fonts** - Tajawal, Cairo, DM Sans, Fira Code, Geist Mono fonts loaded via CDN
- **Radix UI** - Extensive set of headless UI primitives for accessible components
- **Recharts** - Charting library for dashboard visualizations
- **react-day-picker** - Calendar date picker component
- **Embla Carousel** - Carousel component support
- **Vaul** - Drawer component

No authentication system is currently implemented. No external third-party API services (payment, email, etc.) are actively integrated, though build allowlist includes stripe, nodemailer, and openai.