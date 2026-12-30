# Tutor In Town

Consultancy-led home, tutor-home, and online 1-on-1 tuition platform built with **Next.js (App Router, TypeScript, Tailwind CSS)**, REST API routes (`/api/...`), and **PostgreSQL + Prisma ORM** in a unified repository.

## Features Implemented

### Public Website & Hyderabad Local SEO
- **Homepage (`/`)**: Consultancy-focused hero with primary **Find a Tutor** and **Become a Tutor** CTAs, Trust Strip, 4-card Benefits Grid, How It Works, Services, Hyderabad Localities & Subject SEO grids, Testimonials, and FAQs.
- **SEO Routes**:
  - `/areas` and `/areas/hyderabad/[slug]` (Kondapur, Miyapur, Kukatpally, Chandanagar, Hafeezpet, Gachibowli, Madhapur, etc.) with pre-filled enquiry links and `LocalBusiness` JSON-LD.
  - `/tutors/[slug]` subject landing pages (`maths-tutors-in-hyderabad`, `physics-tutors-in-hyderabad`, etc.).
  - `/services`, `/about`, `/faq` (`FAQPage` JSON-LD), `/testimonials`, `/contact`, `/legal/*`, `/sitemap.xml`, and `/robots.txt`.

### Conversion & Verification Flows
- **Parent Requirement Wizard (`/find-a-tutor`)**: 4-step mobile-first wizard with `localStorage` draft recovery, searchable class/board/locality dropdowns, multi-select subject/day/time-slot chips, inline mobile OTP verification, UTM capture, 24-hour duplicate-lead guard, Lead Reference ID (`TIT-L-...`), and pre-filled WhatsApp CTA.
- **Tutor Registration & Private Vault (`/become-a-tutor`)**: 2-stage progressive onboarding — Stage 1 saves teaching profile, reachability radius, and internal minimum fee after OTP verification; Stage 2 uploads Government ID, Qualification Certificate, Profile Photo, and Experience Proof into **private, non-public storage** (`./storage/private` in dev) with MIME + magic-byte validation.

### Protected Admin CRM & Matching Engine (`/admin`)
- **Authentication & RBAC (`/admin/login`)**: Signed HTTP-only JWT cookie sessions (`SUPER_ADMIN`, `LEAD_COUNSELOR`, `VERIFICATION_OFFICER`, `CONTENT_EDITOR`) and security `AuditLog` tracking.
- **KPI & SLA Dashboard (`/admin`)**: Tracks new leads today, **Overdue (>24h SLA)** leads, pending tutor verifications, active placements, and lost leads.
- **Lead Workspace (`/admin/leads/[id]`)**: Lead pipeline management (enforcing `lostReason` when marked `LOST`), follow-up reminders, call/WhatsApp templates, communication log, **100-point rule-based Tutor Matching Engine**, tutor shortlisting, and confirmed placement recording.
- **Tutor Verification Console (`/admin/tutors/[id]`)**: Approve/reject tutors and inspect uploaded verification documents through `/api/admin/documents/[docId]` (RBAC-gated & audited).
- **Placements & Replacements (`/admin/placements`)**: Track monthly fee/commission and trigger 7-day tutor replacements.
- **Complete Website & Funnel Analytics (`/admin/analytics`)**: Tracks first-party page views, avg time spent, scroll depth, CTA/WhatsApp/call clicks, FAQ expansions, Parent & Tutor multi-step form drop-off funnels, client subscriptions (`Subscriber` + marketing opt-ins), UTM attribution, CSV export, and optional GA4/GTM integration (`NEXT_PUBLIC_GA_MEASUREMENT_ID` / `NEXT_PUBLIC_GTM_ID`).

---

## Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and adjust values if needed:
```bash
cp .env.example .env
```

### 3. Start PostgreSQL
Option 1 — Using Docker Compose:
```bash
docker compose up -d
```
Option 2 — Using Prisma's built-in local Postgres server (`prisma dev`):
```bash
npx prisma dev
```
*(Update `DATABASE_URL` in `.env` with the URL `prisma dev` prints, and include `&pgbouncer=true` if using a pooled connection.)*

### 4. Push Schema & Seed Data
```bash
npm run db:push
npm run db:seed
```
Default seeded accounts (configured via `.env`):
- **Super Admin:** `admin@tutorintown.in` / `ChangeMe@2026!`
- **Lead Counselor:** `counselor@tutorintown.in` / `Counselor@2026!`

### 5. Run Development Server
```bash
npm run dev
```
Visit `http://localhost:3000` (Public site) or `http://localhost:3000/admin/login` (Admin CRM).

---

## Scripts & Testing
- `npm run typecheck` — Run TypeScript typechecking (`tsc --noEmit`).
- `npm run test:unit` — Run unit tests for matching scorer, validation, and file magic-byte checks.
- `npm run build` — Generate Prisma Client and build production Next.js bundle.

---

## Production Integration Notes
- **OTP & SMS/WhatsApp (`src/lib/adapters/otp.ts`)**: Supports `OTP_PROVIDER=dev | whatsapp_cloud | twilio_verify` with optional `OTP_FALLBACK_PROVIDER`. Set Meta WhatsApp Cloud or Twilio Verify credentials in `.env` (see `.env.example`).
- **Counselor Alerts (`src/lib/adapters/notifications.ts`)**: Supports `NOTIFICATION_PROVIDER=dev | resend | smtp | whatsapp_cloud` (comma-separated supported, e.g., `resend,whatsapp_cloud` or `smtp,whatsapp_cloud`) sending to `COUNSELOR_ALERT_EMAIL` and the business WhatsApp number in src/lib/constants.ts.
- **Bot & Rate-Limit Hardening (`src/lib/turnstile.ts`, `src/lib/rate-limit.ts`)**: Automatically activates **Cloudflare Turnstile** on public forms when `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` are set, and switches to **Upstash Redis** rate limiting when `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` are set.
- **Private Document Storage (`src/lib/adapters/storage.ts`)**: Stores files outside `/public` locally by default (`STORAGE_PROVIDER=local`). Use a persistent volume on VPS/Docker or swap to private S3/Cloudflare R2 for serverless hosts.
- **Security**: Change `ADMIN_SESSION_SECRET`, `SEED_ADMIN_PASSWORD`, and database credentials before deploying.
