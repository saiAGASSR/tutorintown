# Tutor In Town — Live Vercel Deployment, Integration Flow & Next Steps

> **Live Preview URL:** `https://tutorintown.vercel.app/`  
> **GitHub Repository:** `https://github.com/saiAGASSR/tutorintown.git` (`main`)  
> **App Stack:** Next.js App Router (TypeScript + Tailwind CSS) • REST APIs (`/api/*`) • PostgreSQL + Prisma ORM

---

## 1. Current Live Deployment State

- **Hosting Platform:** Vercel (`saiagassrs-projects/tutorintown`, deployed via Vercel CLI `npx vercel --prod`)
- **Database:** Vercel **Prisma Postgres** (`Singapore (Southeast) — sin1`, Free plan)
- **Build Command:** `npm run build` (`prisma generate && next build`)
- **Vercel CLI Safeguards:** `.vercel` ignored in `.gitignore`; `.env`, `.env*.local`, `storage`, `node_modules`, and `.next` excluded via `.vercelignore`
- **Public Contact Defaults** (`src/lib/constants.ts`):
  - Brand Name: `Tutor In Town`
  - Support Phone: `+91 91007 77077`
  - WhatsApp Number: `919100777077`
  - Support & Counselor Alert Email: `saitejadulam12345@gmail.com`

---

## 2. Step-by-Step Integration Flow (From Preview → Real Public Production)

Follow these steps **in order** whenever you are ready to turn on each real-world service. Remember: **all code adapters are already written** — you only create the accounts, paste the keys into **Vercel → Project → Settings → Environment Variables**, and run `npx vercel --prod` (or Redeploy) once you finish!

---

### Step 0 — Push Schema & Seed Your Live Vercel Database *(Do First if DB is Empty)*
Test **`https://tutorintown.vercel.app/api/health`** in your browser:
- If it shows `{"ok":true,"database":"connected"}` **and** `/admin/login` works, your DB tables & seed are ready.
- If `/api/health` or `/admin/login` shows a database/table error, push the schema and seed once from VS Code:
  ```powershell
  cd "C:\Users\Sai Teja\Documents\GitHub\tut\tutorintown"
  npx vercel env pull .env.vercel.tmp --environment=production
  $dbLine = (Get-Content .env.vercel.tmp | Where-Object { $_ -like 'DATABASE_URL=*' } | Select-Object -First 1)
  $env:DATABASE_URL = $dbLine.Split('=', 2)[1].Trim('"')
  npx prisma db push
  npx tsx prisma/seed.ts
  Remove-Item .env.vercel.tmp
  ```
- Test `/admin/login` (`admin@tutorintown.in` / your `SEED_ADMIN_PASSWORD`) and `/admin/analytics`.

---

### Step 1 — Wire Private Document Storage (`Cloudflare R2` — Recommended)
> **Why:** On Vercel, `STORAGE_PROVIDER=local` uses temporary `/tmp` storage, which resets on redeployments. Tutor IDs & certificates need permanent private storage.

1. Log into **Cloudflare Dashboard → R2 Object Storage → Create bucket**:
   - Name: `tutorintown-private`
   - Keep **Public Access OFF** (files are served strictly through `/api/admin/documents/[docId]` behind admin login).
2. Go to **R2 → Manage R2 API Tokens → Create API Token**:
   - Permissions: **Object Read & Write**
   - Scope to bucket: `tutorintown-private`
   - Copy **Account ID**, **Access Key ID**, and **Secret Access Key**.
3. Add these in **Vercel → Settings → Environment Variables**:
   - `STORAGE_PROVIDER` = `s3`
   - `S3_BUCKET` = `tutorintown-private`
   - `S3_REGION` = `auto`
   - `S3_ENDPOINT` = `https://<YOUR_CLOUDFLARE_ACCOUNT_ID>.r2.cloudflarestorage.com`
   - `S3_ACCESS_KEY_ID` = `<your-r2-access-key-id>`
   - `S3_SECRET_ACCESS_KEY` = `<your-r2-secret-access-key>`

*(Code wired in `src/lib/adapters/storage.ts` using `@aws-sdk/client-s3`.)*

---

### Step 2 — Wire Instant Counselor Email Alerts (`Gmail SMTP` or `Resend`)
> **Why:** Sends an instant email to `saitejadulam12345@gmail.com` with `referenceCode`, `locality`, `classGrade`, `subjects`, and a direct `/admin/leads/<id>` CRM link whenever a parent or tutor submits.

**Option A — Gmail SMTP (Fastest using `saitejadulam12345@gmail.com`):**
1. Open Google Account (`saitejadulam12345@gmail.com`) → **Security → 2-Step Verification → App passwords**.
2. Create an App Password named `TutorInTown` and copy the 16-character code.
3. Add/update in **Vercel Environment Variables**:
   - `NEXT_PUBLIC_SITE_URL` = `https://tutorintown.vercel.app` *(or your custom domain later)*
   - `NOTIFICATION_PROVIDER` = `smtp` *(or `smtp,whatsapp_cloud` after Step 3)*
   - `COUNSELOR_ALERT_EMAIL` = `saitejadulam12345@gmail.com`
   - `SMTP_HOST` = `smtp.gmail.com`
   - `SMTP_PORT` = `465`
   - `SMTP_SECURE` = `true`
   - `SMTP_USER` = `saitejadulam12345@gmail.com`
   - `SMTP_FROM_EMAIL` = `saitejadulam12345@gmail.com`
   - `SMTP_PASS` = `<16-char-google-app-password>`

**Option B — Resend (Alternative if using a custom domain like `alerts@tutorintown.in`):**
1. Verify your domain in **Resend** and create an API key.
2. Set `NOTIFICATION_PROVIDER=resend`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`.

*(Code wired in `src/lib/adapters/notifications.ts`.)*

---

### Step 3 — Wire Live Mobile OTP (`Twilio Verify` and/or `Meta WhatsApp Cloud API`)
> **Why:** Replaces the staging preview code with real 6-digit OTP delivery to parent & tutor phones.

**Option A — Twilio Verify (Fastest for Indian SMS OTP without waiting for DLT approval):**
1. Create a **Twilio** account → **Verify → Services → Create new Service** (`Tutor In Town`).
2. Add in **Vercel Environment Variables**:
   - `OTP_PROVIDER` = `twilio_verify`
   - `TWILIO_ACCOUNT_SID` = `AC...`
   - `TWILIO_AUTH_TOKEN` = `<your-twilio-auth-token>`
   - `TWILIO_VERIFY_SERVICE_SID` = `VA...`
   - `TWILIO_VERIFY_CHANNEL` = `sms`
   - **Delete `ALLOW_DEMO_OTP_PREVIEW`** (or set to `false`).

**Option B — Meta WhatsApp Cloud API (WhatsApp OTP + WhatsApp Counselor Alerts):**
1. Open **Meta for Developers** → Create a Business App → add the **WhatsApp** product.
2. Connect a WhatsApp business phone number (cannot be an active personal WhatsApp account on the same SIM) and generate a **Permanent System User Access Token** + copy the **Phone Number ID**.
3. Create an **Authentication Template** (e.g., `otp_verification`, language `en_US`) with 1 OTP body variable + Copy Code button, and wait for Meta approval.
4. Create a **Utility Template** (e.g., `counselor_lead_alert`) for counselor notifications if alerting outside the 24h customer-service window.
5. Add in **Vercel Environment Variables**:
   - `OTP_PROVIDER` = `whatsapp_cloud` *(and optionally `OTP_FALLBACK_PROVIDER` = `twilio_verify`)*
   - `WHATSAPP_PHONE_NUMBER_ID` = `<meta-phone-number-id>`
   - `WHATSAPP_ACCESS_TOKEN` = `<meta-permanent-token>`
   - `WHATSAPP_OTP_TEMPLATE_NAME` = `otp_verification`
   - `WHATSAPP_OTP_TEMPLATE_LANG` = `en_US`
   - `WHATSAPP_OTP_INCLUDE_COPY_BUTTON` = `true`
   - `WHATSAPP_COUNSELOR_TEMPLATE_NAME` = `counselor_lead_alert`
   - Update `NOTIFICATION_PROVIDER` = `smtp,whatsapp_cloud`
   - **Delete `ALLOW_DEMO_OTP_PREVIEW`**!

*(Code wired in `src/lib/adapters/otp.ts` and `src/lib/adapters/notifications.ts`.)*

---

### Step 4 — Enable Anti-Bot & Distributed Rate Limiting (`Turnstile` + `Upstash Redis`)
1. **Cloudflare Turnstile (CAPTCHA-free anti-spam on `/find-a-tutor`, `/become-a-tutor`, `/contact`):**
   - Cloudflare Dashboard → **Turnstile → Add Widget** → add hostname `tutorintown.vercel.app` (and your custom domain later).
   - Add to **Vercel Environment Variables**:
     - `NEXT_PUBLIC_TURNSTILE_SITE_KEY` = `<site-key>`
     - `TURNSTILE_SECRET_KEY` = `<secret-key>`
2. **Upstash Redis (Distributed rate limiting across serverless Vercel instances):**
   - Upstash Console → **Create Database** → Region: **Singapore (`ap-southeast-1`)**.
   - Add to **Vercel Environment Variables**:
     - `UPSTASH_REDIS_REST_URL` = `https://...upstash.io`
     - `UPSTASH_REDIS_REST_TOKEN` = `<token>`

*(Code wired in `src/lib/turnstile.ts`, `src/components/TurnstileWidget.tsx`, and `src/lib/rate-limit.ts`.)*

---

### Step 5 — Redeploy & Verify All Integrations Live
After adding the environment variables in Vercel:
1. Run `npx vercel --prod` from `C:\Users\Sai Teja\Documents\GitHub\tut\tutorintown` (or click **Deployments → Redeploy** with build cache unchecked so `NEXT_PUBLIC_*` variables bake into the client bundle).
2. Test on your live mobile phone:
   - Submit `/find-a-tutor` → confirm Turnstile passes, real OTP arrives, Reference ID is generated, and email/WhatsApp counselor alert arrives at `saitejadulam12345@gmail.com` / `919100777077`.
   - Submit `/become-a-tutor` + upload a PDF/JPG → confirm the file appears in Cloudflare R2 under `private/...` and opens inside `/admin/tutors/[id]`.
   - Verify `/admin/analytics` records page views, scroll depth, form steps, and submissions.

---

### Step 6 — Security, Custom Domain & Go-Live Cleanup
1. **Rotate Credentials & Remove Demo Records:**
   - Change `SEED_ADMIN_PASSWORD`, rotate `ADMIN_SESSION_SECRET`, update/disable `counselor@tutorintown.in`, and remove the 3 seeded sample tutors (`TIT-T-2026-1001..1003`) and sample lead (`TIT-L-2026-1001`) before running real marketing.
2. **Custom Domain & SEO:**
   - Attach your custom domain (e.g., `https://tutorintown.in`) under **Vercel → Settings → Domains**, update `NEXT_PUBLIC_SITE_URL`, redeploy, and submit `/sitemap.xml` to **Google Search Console** (+ optional `NEXT_PUBLIC_GA_MEASUREMENT_ID`).
3. **Database Migrations & Backups:**
   - Create versioned SQL migrations (`npx prisma migrate dev`) and use `npx prisma migrate deploy` going forward, and verify scheduled Postgres backups.
4. **Legal & DPDP Polish:**
   - Add your registered business name, correspondence address, and grievance email to `src/app/legal/[slug]/page.tsx`.
5. **Recommended First-Week Launch Strategy:**
   - Onboard **15–30 real Hyderabad tutors** across Kondapur, Miyapur, Kukatpally, Chandanagar, Hafeezpet, and Gachibowli *before* running parent ads so early leads match quickly.

---

## 3. Environment Variables Quick-Reference Table

| Variable | Feature |
|---|---|
| `DATABASE_URL` | Prisma Postgres (Vercel Storage) |
| `ADMIN_SESSION_SECRET` | Admin JWT cookie signing (>= 32 chars) |
| `NEXT_PUBLIC_SITE_URL` | Canonical SEO URL, sitemaps, and CRM alert links |
| `COUNSELOR_ALERT_EMAIL`, `COUNSELOR_ALERT_WHATSAPP` | `saitejadulam12345@gmail.com`, `919100777077` |
| `STORAGE_PROVIDER`, `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Cloudflare R2 / AWS S3 private document storage |
| `OTP_PROVIDER`, `OTP_FALLBACK_PROVIDER`, `ALLOW_DEMO_OTP_PREVIEW` | `twilio_verify` / `whatsapp_cloud` (remove demo preview in prod) |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID`, `TWILIO_VERIFY_CHANNEL` | Twilio Verify SMS/WhatsApp OTP |
| `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_OTP_TEMPLATE_NAME`, `WHATSAPP_COUNSELOR_TEMPLATE_NAME` | Meta WhatsApp Cloud API OTP & alerts |
| `NOTIFICATION_PROVIDER`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | Counselor email & WhatsApp alerts |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile bot protection |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis distributed rate limiting |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_GTM_ID` | Optional GA4 / GTM alongside built-in `/admin/analytics` |

---

## 4. Phase 2 Expansion Suggestions (After Launch)
1. **Admin 2FA (TOTP):** Wire Google Authenticator verification using the `User.twoFactorEnabled` column already in `prisma/schema.prisma`.
2. **Parent & Tutor Self-Service Portals:** Let parents check demo schedules and tutors accept/decline shortlisted leads directly.
3. **Automated Parent/Tutor WhatsApp Updates:** Automated status notifications when tutors are shortlisted or demos are booked.
4. **Public Tutor Directory & Razorpay/UPI Invoicing:** Privacy-masked public tutor showcase and placement commission invoicing once volume grows.
