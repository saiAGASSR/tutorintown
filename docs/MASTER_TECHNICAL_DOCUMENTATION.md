# Tutor In Town — Master technical documentation

> **Local change since baseline** · Registration OTP is paused by default. Steps below about form verification and duplicate references apply when NEXT_PUBLIC_REGISTRATION_OTP=true at build time. Rebuild to change modes. While paused, the forms accept submissions without codes, leave otpVerifiedAt null, preserve existing parent contact details and withhold existing references. Portal login still requires OTP. New unverified tutors remain ineligible for portal sharing until their mobile is verified. Re-enabling the setting does not verify prior submissions.

**Baseline** · main at `1e4958c` · Source review of the application, schema and scripts. This describes the checkout, not the state of a live deployment. Paths are relative to the repository root. Diagrams use Mermaid.

Tutor In Town coordinates one-to-one tuition through counselors. A parent submits a requirement, a tutor applies and supplies evidence, and staff choose which verified candidates to share. A suggestion, a shared proposal, a confirmed demo and a paying placement are four different events. Counting them as the same conversion will overstate outcomes.

| If you need to… | Start here |
|---|---|
| Understand the system or locate code | [Architecture](#1-architecture) · [Repository map](#2-repository-map) |
| Trace a customer journey | [Parents](#3-parent-journey) · [Tutors](#4-tutor-journey) |
| Explain a recommendation or manage work | [Matching](#5-matching) · [Admin](#6-admin-operations) · [Placements](#10-placements-and-replacements) |
| Change a contract | [Data model](#7-data-model) · [HTTP API](#8-http-api) |
| Configure or troubleshoot a release | [Integrations](#9-integrations) · [Access](#11-authentication-and-data-handling) · [Runbook](#12-deployment-and-maintenance) |

## 1. Architecture

This is one Next.js 16 App Router application with React 19, TypeScript and Tailwind CSS 4. The public site, parent portal, staff CRM and server endpoints share a deployment. PostgreSQL holds business records. Document bytes have a separate storage lifecycle.

```mermaid
flowchart LR
  Visitor[Public browser] --> Pages[Public pages and wizards]
  Parent[Parent] --> Portal[Parent portal]
  Staff[Staff] --> CRM[Admin pages]
  Pages --> API[Next.js route handlers]
  CRM --> API
  Portal --> Actions[Server actions and photo route]
  Portal -->|OTP| API
  Pages -->|Server rendering| DB[Prisma]
  CRM -->|Server rendering| DB
  API --> DB
  Actions --> DB
  DB --> PG[(PostgreSQL)]
  API --> Files[(Private files or S3)]
  Actions --> Files
  API --> Providers[OTP and counselor notifications]
  API --> Checks[Turnstile and rate limits]
```

**Read path.** The root [layout](../src/app/layout.tsx) composes shared UI and scripts. [Public data](../src/lib/public-data.ts) supplies locality, FAQ and review content with fallback data. A rendered homepage alone cannot establish database health. Public routes include `/`, `/services`, `/about`, `/faq`, `/testimonials`, `/contact` and `/legal/[slug]`. The locality directory at `/areas` leads to `/areas/[city]/[slug]`. The `/tutors/[slug]` pages target subject searches. They are landing pages, not individual tutor accounts. Check the sitemap, robots rules and metadata when changing slugs.

**Write path.** Client components collect input and call same-origin endpoints. Handlers apply the relevant validation, identity checks and limits, then use Prisma or an adapter. Some server pages read Prisma directly. Parent mutations use server actions. A change to an API handler alone may therefore leave a second path unchanged.

**Presentation.** The public shell, navigation, motion, storybook, character dialogue and read-aloud components are separate from lead processing. Keep voice recordings and mouth cues synchronized with dialogue. See [illustration notes](illustrations.md) and [dialogue tests](../tests/unit/dialogue.test.ts). The App Router icon lives under `src/app/icon.*`.

## 2. Repository map

| Location | Responsibility |
|---|---|
| Root | [Package commands](../package.json), dependency lock, TypeScript, Next and PostCSS settings, Docker Compose, environment template and deployment exclusions |
| `docs/` | Release notes, launch plan and tracker, illustration notes and this guide |
| `prisma/` | [Schema](../prisma/schema.prisma), [seed](../prisma/seed.ts) and incremental [portal SQL](../prisma/updates/parent-portal.sql) |
| `scripts/` | [Launch checks](../scripts/check-launch.mjs) and [conditional schema setup](../scripts/portal-schema.mjs) |
| `public/illustrations/`, `public/voices/` | Static artwork and audio served publicly. Keep tutor evidence out of these directories. |
| `src/app/` | Route folders, layout, metadata, global, character and motion CSS. A bracketed segment represents a dynamic parameter. |
| `src/app/parent/` | Login UI, server-rendered dashboard, actions and protected photo route |
| `src/app/admin/` | Login, dashboard, leads and tutors with detail pages, placements, analytics, content and audit logs |
| `src/app/api/` | Public and staff HTTP endpoints listed in section 8 |
| `src/components/` | Form wizards, selectors, OTP and Turnstile widgets, navigation, animation, contact, subscriptions and tracking |
| `src/components/admin/` | Staff shell, boards, detail editors, analytics, moderation and placement clients |
| `src/lib/` | Prisma client, auth and page guard, parent predicates, audit, reference generation, validation, constants, public data, matching, analytics and abuse controls |
| `src/lib/adapters/` | Provider-specific notifications, OTP and private storage |
| `tests/unit/`, `tests/integration/` | Isolated business rules and HTTP smoke test against a running server |

When changing a form field, trace it through the wizard, [Zod schemas](../src/lib/validation.ts), route mapping, schema, staff detail view and parent-facing selection. Adjust the scorer only if the field should change rank. Update tests and any analytics labels at the same time.

## 3. Parent journey

### Intake and duplicate handling

1. Open [Find a Tutor](../src/app/find-a-tutor/page.tsx). The [wizard](../src/components/ParentRequirementWizard.tsx) collects academic needs, location and mode, schedule, budget, preferences and parent contact details. It can restore a local draft. Check shared devices for leftover drafts during QA.
2. Select a grade, board and subjects. Mode values are `STUDENT_HOME`, `TUTOR_HOME`, `ONLINE` and `HYBRID`. Keep fee units explicit. The database supports hourly and monthly values.
3. Verify the mobile for `PARENT_LEAD`. The [lead handler](../src/app/api/leads/route.ts) checks rate, payload, human verification and recent browser verification or an inline code. Incoming attribution can include UTM source, medium, campaign, landing page and referrer.
4. The duplicate lookup uses **mobile + class grade**, creation within 24 hours and status other than `LOST`. A different subject for the same grade can still match. A duplicate returns success with `duplicate: true` and the existing reference. Do not count it as a new lead.
5. Otherwise the handler upserts the parent by mobile and creates a `NEW` requirement. The [reference helper](../src/lib/reference.ts) produces `TIT-L-YYYY-XXXXXX` and computes the deadline from `BRAND.slaHours` (24 elapsed hours). The handler logs intake and calls the counselor alert adapter. Keep the reference for follow-up.

```mermaid
sequenceDiagram
  participant P as Parent
  participant A as Next.js server
  participant D as Database
  participant C as Counselor
  P->>A: Verify PARENT_LEAD and submit
  A->>D: Look up recent requirement
  alt Existing requirement
    A-->>P: Existing reference and duplicate flag
  else New requirement
    A->>D: Upsert parent, create lead and log
    A->>C: Attempt intake alert
    A-->>P: Lead reference
  end
  C->>A: Score, shortlist, share and set proposal
  P->>A: Verify PARENT_LOGIN
  A->>D: Create session for existing parent
  P->>A: Confirm demo with match ID and version
  A->>D: Conditionally update owned future demo
  D-->>A: Updated row count
  A-->>P: Refresh portal or flag changed terms
```

### Parent portal

The [portal](../src/app/parent/page.tsx) uses a separate `PARENT_LOGIN` challenge. A successful code can start a session only for an existing parent mobile. Lead submission does not sign the parent in. Requirements belong to the session parent. A match must pass both the sharing status and current tutor verification predicates in [parent.ts](../src/lib/parent.ts).

The counselor saves a parent-facing quote, optional demo date and photo preference. The quote is text, independent of the tutor’s private fee floor. The [confirmation action](../src/app/parent/actions.ts) requires ownership, a visible match, a supplied version equal to `updatedAt`, no prior confirmation, a future demo and a non-null quote. Its conditional update sets `confirmedAt`. A stale or ineligible submission redirects to `/parent?changed=1`. Refresh and review the new terms before trying again. Confirmation leaves placement creation to staff.

## 4. Tutor journey

1. The [registration wizard](../src/components/TutorRegistrationWizard.tsx) collects identity, contact, locality, reachable areas, travel radius, modes, qualifications, experience, classes, boards, subjects, languages, schedule and fees. Consent and `TUTOR_REG` verification belong to this submission.
2. [Registration](../src/app/api/tutors/route.ts) rejects a duplicate mobile with HTTP 409. A new profile starts at `VERIFICATION_PENDING`. The 201 response supplies a tutor identifier, `TIT-T-YYYY-XXXXXX` reference and resume token. The token authorizes uploads. Keep it private. The server also records a communication and attempts a staff alert.
3. [Document upload](../src/app/api/tutors/%5Bid%5D/documents/route.ts) accepts multipart data for one document. The tutor ID and token must match. Accepted types are `GOVT_ID`, `QUALIFICATION_CERT`, `PROFILE_PHOTO` and `EXPERIENCE_PROOF`. The 5 MiB limit and MIME/signature checks cover PDF, JPEG, PNG and WebP. Bytes go to private storage and metadata to `VerificationDocument`.
4. Once both ID and qualification types have been uploaded, a pending profile advances to `APPLIED`. This only establishes receipt. Staff can mark a document `VERIFIED` or `REJECTED` and manage profile status separately. Profile states also include `UNDER_REVIEW`, `APPROVED`, `ACTIVE`, `INACTIVE` and `REJECTED`.
5. Portal eligibility requires approved or active status, recorded OTP verification, consent, a verified ID and a verified qualification. **Any unverified or rejected document of either required type also blocks visibility**, even if another copy passed. Inspect the whole document history when a shared tutor disappears. Photo display separately requires sharing permission and a verified JPEG, PNG or WebP profile image.

There is no dedicated tutor dashboard route in this revision. Existing applicants are directed to contact the team for updates.

## 5. Matching

[Suggestions](../src/app/api/admin/leads/%5Bid%5D/match-suggestions/route.ts) assemble eligible profiles and run [evaluateTutorMatch](../src/lib/matching.ts). By default the pool is `APPROVED` and `ACTIVE`. Setting `includePending=true` adds `APPLIED` and `UNDER_REVIEW`, excluding `VERIFICATION_PENDING`. Optional locality, subject, board and mode filters narrow the pool. Staff suggestions and parent visibility use different checks.

| Component | Max | Rule |
|---|---:|---|
| Subjects | 30 | Round 30 × covered requested subjects / total requested. Empty request scores zero. |
| Grade | 20 | Exact normalized membership in tutor grades |
| Mode | 15 | Exact 15. Hybrid request with student-home or online support 10. Otherwise a tutor offering hybrid gets 12. Other mismatches score zero. |
| Locality | 15 | Online or same locality 15, explicitly reachable 12, otherwise same city 5, other city zero. No distance calculation. |
| Board | 10 | Exact normalized board membership |
| Schedule | 5 | At least one day and slot overlap 5, one dimension only 3, neither requested 3, otherwise zero. Days and slots are separate lists. |
| Budget | 5 | Compare parent maximum to internal minimum, falling back to expected minimum. With nonzero values and identical units, affordable scores 5 and over budget scores zero. Otherwise 3. |

Text comparisons generally trim and lowercase. Mode is an enum. Language and gender preferences generate warnings only. Scores of 75–100 are **STRONG**, 50–74 **GOOD**, and below 50 **NEAR_MATCH**. Sort by descending score, rating, then total experience. Review the warnings even for strong matches.

**Worked example.** A tutor covers Maths but not Physics, matches grade, mode and board, travels to the locality, overlaps on days only and charges hourly against a monthly budget. The result is 15 + 20 + 15 + 12 + 10 + 3 + 3 = **78, STRONG**. The counselor still needs to resolve Physics coverage, exact time and comparable pricing.

[Shortlisting](../src/app/api/admin/leads/%5Bid%5D/shortlist/route.ts) recalculates a score and upserts one match per requirement/tutor pair. A stored breakdown is a snapshot. Query suggestions again after a profile changes. The default is `SHORTLISTED`. Staff can record `CONTACTED`, `TUTOR_ACCEPTED` or `TUTOR_DECLINED`. Only `SHARED_WITH_PARENT` and `SELECTED` can pass the portal status filter. Moving outside those states clears quote, demo, photo permission and confirmation. Editing a proposal also clears confirmation.

## 6. Admin operations

Start at `/admin/login`. Protected pages use the [page guard](../src/lib/admin-page-guard.ts). The table describes HTTP permissions in the handlers. A visible navigation item does not grant access.

| Capability | SUPER_ADMIN | LEAD_COUNSELOR | VERIFICATION_OFFICER | CONTENT_EDITOR |
|---|:---:|:---:|:---:|:---:|
| Session and KPIs | Yes | Yes | Yes | Yes |
| View leads, tutors and private documents | Yes | Yes | Yes | — |
| Edit tutor profile status, notes and rating | Yes | Yes | Yes | — |
| Review document status | Yes | — | Yes | — |
| Log communication | Yes | Yes | Yes | — |
| Edit leads, match, share and manage placements | Yes | Yes | — | — |
| Read content and analytics, export analytics | Yes | Yes | — | Yes |
| Modify content | Yes | — | — | Yes |
| Read audit log | Yes | — | — | — |

### Daily counselor workflow

1. At `/admin`, triage new and overdue leads and outstanding tutor reviews. [KPI counts](../src/app/api/admin/kpis/route.ts) define today using server midnight. Overdue means past SLA while `NEW` or `CONTACTED`. Active requirements exclude `LOST` and `COMPLETED`. Shortlisted counts combine `TUTORS_SHORTLISTED` and `PARENT_REVIEWING`.
2. At `/admin/leads`, search by reference or contact, filter and open `/admin/leads/[id]`. Assign staff, record follow-up and verify the request over the agreed channel. Save a communication summary. A WhatsApp link alone does not establish delivery.
3. At `/admin/tutors/[id]`, inspect the profile, review documents with an authorized account and update suitability. Document review and profile approval are distinct writes.
4. Return to the lead, review suggestions and contact tutors. Saving a match moves a lead in `NEW`, `CONTACTED` or `VERIFIED` to `TUTORS_SHORTLISTED`. Share the agreed candidate, then save the quote, proposed time and photo choice. Check the parent view before relying on it.
5. Track parent review, demo and tutor agreement. Record a placement when classes start. Marking a lead `LOST` requires a nonblank `lostReason`. The sequence below is an operating convention. The update schema accepts statuses without enforcing every intermediate step.

```mermaid
flowchart LR
  NEW --> CONTACTED --> VERIFIED --> TUTORS_SHORTLISTED
  TUTORS_SHORTLISTED --> PARENT_REVIEWING --> TUTOR_CONFIRMED
  TUTOR_CONFIRMED --> CLASSES_STARTED --> COMPLETED
  CONTACTED -->|reason| LOST
  CLASSES_STARTED -->|staff replacement| VERIFIED
```

### Content and reporting

At `/admin/content`, create and moderate reviews, add FAQs and toggle service areas. Check the corresponding public pages after changes. At `/admin/analytics`, compare visitor and session activity, time, scroll depth, CTA clicks, registration steps, attribution and subscriptions. The [tracker](../src/components/AnalyticsTracker.tsx) and [browser client](../src/lib/analytics-client.ts) supply events to the [aggregator](../src/lib/analytics-aggregate.ts). Compare funnel completions with unique database records because retries, duplicate submissions and missing browser events can change totals. Use `/admin/audit-logs` for staff actions and the entity communication history for customer contact.

## 7. Data model

[Prisma schema](../prisma/schema.prisma) is authoritative for fields, nullability, indexes and enums. The diagram shows foreign-key relationships. Standalone records and logical references follow it.

```mermaid
erDiagram
  ParentProfile ||--o{ ParentSession : authenticates
  ParentProfile ||--o{ TuitionRequirement : submits
  User o|--o{ TuitionRequirement : assigned
  TutorProfile ||--o{ VerificationDocument : supplies
  User o|--o{ VerificationDocument : reviews
  TuitionRequirement ||--o{ Match : considers
  TutorProfile ||--o{ Match : proposed
  User o|--o{ Match : shortlists
  TuitionRequirement ||--o{ Placement : results_in
  TutorProfile ||--o{ Placement : teaches
  User o|--o{ CommunicationLog : records
  User o|--o{ AuditLog : acts
```

| Model | Identity and operational meaning |
|---|---|
| User | Unique staff email, password hash, role, activation and login metadata. Separate from parents and applicants. |
| ParentProfile | Unique mobile, name, WhatsApp, optional email, preferred contact and marketing consent. Multiple children or requests can share a parent. |
| ParentSession | Token hash primary key, indexed parent and expiry. Session lifetime differs from OTP lifetime. |
| TuitionRequirement | Unique reference, parent, student details, academic arrays, schedule, fee limits, consent, attribution, SLA and assignment. Indexes cover status/date, city/locality and deadline. |
| TutorProfile | Unique mobile, reference and resume token. Holds teaching arrays, travel reach, qualifications, pricing, notes and rating. Indexed by status/city and locality. |
| VerificationDocument | Tutor, type, storage key, original filename, MIME, size, review status, reviewer, note and time. Tutor/type is indexed, allowing repeated submissions. |
| Match | Unique requirement/tutor pair, score, JSON breakdown, status, staff attribution, quote, demo, confirmation and photo flag. Indexed by requirement/score. |
| Placement | Requirement and tutor, monthly fee, commission, start, status and notes. No unique requirement/tutor constraint and no direct match foreign key. |
| CommunicationLog | Channel, direction, summary and optional staff author. Entity type plus ID points logically to a lead, tutor or placement. |
| AuditLog | Optional actor, action, entity type/ID, metadata, IP and time. Entity links are logical. |
| OtpVerification | Mobile, purpose, code hash, attempts, expiry and verification timestamp. Latest lookup uses mobile, purpose and creation time. |
| ServiceArea | Unique city slug/locality slug pair, zone, pincodes, activation and SEO fields. Lead locality is stored as text. |
| Review | Author, role, locality, rating, quote and moderation state (pending, approved or hidden). |
| FaqItem | Category, question, answer, ordering and publication flag. |
| ContactEnquiry | Contact details, subject and message. An enquiry is separate from a tuition requirement. |
| Subscriber | Independently unique optional email and mobile, audience role, locality, source, status and campaign source. |
| AnalyticsEvent | Visitor/session IDs, event, page, element, duration, scroll, device, attribution and JSON metadata. Time indexes support event, path, visitor and session queries. |

For reports, aggregate matches and placements separately by requirement ID before joining. Two matches and three placements would otherwise produce six rows for one lead. Use the internal ID for joins and the reference code for support conversations.

## 8. HTTP API

Paths below are relative to the site origin. Replace bracketed IDs with internal IDs. Send JSON unless indicated. Use the same browser cookie context across OTP, intake and session requests. Check both the HTTP status and response body. Typical failures include invalid input (400), missing session (401), insufficient permission (403), unavailable record (404), conflict (409) and throttling (429). Consult [route handlers](../src/app/api) and [validation schemas](../src/lib/validation.ts) for exact payloads. Some routes define additional schemas inline.

### Public and parent endpoints

| Method | Path | Contract and effects |
|---|---|---|
| GET | `/api/health` | Checks PostgreSQL and portal schema symbols. Returns connected or 503 if unavailable. |
| GET | `/api/meta/options` | Cities, active localities and form option lists. Uses constants when database areas are unavailable or empty. |
| GET | `/api/otp/send` | No-store channel and readiness flags for forms and login. Sends nothing. |
| POST | `/api/otp/send` | Mobile and purpose. Issues a challenge through the configured provider. |
| POST | `/api/otp/verify` | Mobile, purpose and six-digit code. Consumes challenge and establishes form proof or parent session. |
| POST | `/api/leads` | Parent and requirement payload. Returns new or duplicate reference. See section 3. |
| POST | `/api/tutors` | Tutor profile payload. Returns tutorId, referenceCode and resumeToken. |
| POST | `/api/tutors/[id]/documents` | Multipart file, docType and resumeToken. Stores private evidence and metadata. |
| POST | `/api/contact` | Name, mobile, optional email, subject and message create an enquiry. |
| POST | `/api/subscribe` | Email or mobile plus audience and source data. Updates existing subscriber or creates one. |
| POST | `/api/analytics/track` | Object containing an events array of 1–25 validated browser events. |
| GET | `/parent/photo/[id]` | **Match ID**. Owner session, shared match, photo permission and verified image required. Returns newest eligible image with private no-store caching or 404. |

The portal also exposes `logout`, `confirmVisit` and `requestReplacement` as framework server actions. Their form fields are respectively none, `match` plus `version`, and `placement` plus `reason`. Do not hard-code generated action URLs into integrations.

### Staff endpoints

Every route in this table uses the `/api/admin` prefix **already included** in the path. See section 6 for authorization.

| Method | Path | Contract and effects |
|---|---|---|
| POST | `/api/admin/auth/login` | Email and password. Checks active staff account and sets cookie. |
| POST | `/api/admin/auth/logout` | Clears admin cookie. |
| GET | `/api/admin/auth/me` | Current authenticated staff identity. |
| GET | `/api/admin/kpis` | Dashboard counts and staff data. |
| GET | `/api/admin/leads` | Filters status, locality, board, subject, overdue=true and q. Up to 100. |
| GET | `/api/admin/leads/[id]` | Lead detail and related records for the counselor workspace. |
| PATCH | `/api/admin/leads/[id]` | Status, lostReason, assignedStaffId and nextFollowUpAt. |
| GET | `/api/admin/leads/[id]/match-suggestions` | Ranked candidates. Filters locality, subject, board, mode and includePending. |
| POST | `/api/admin/leads/[id]/shortlist` | tutorId and optional match status. Recomputes and saves a match. |
| PATCH | `/api/admin/leads/[id]/shortlist` | match, quote (1–1500 characters), demo (ISO datetime with offset or null), photo (boolean). Requires visible eligible match on this lead. |
| GET | `/api/admin/tutors` | Filters status, locality, subject and q. Up to 100. |
| GET | `/api/admin/tutors/[id]` | Tutor detail including evidence metadata. |
| PATCH | `/api/admin/tutors/[id]` | Status, verificationNotes and rating from 1 to 5. |
| GET | `/api/admin/documents/[docId]` | Read private document bytes by document ID. Audited. |
| PATCH | `/api/admin/documents/[docId]` | Record review decision and associated review information. |
| POST | `/api/admin/communications` | Entity type and ID, channel, direction and summary. Creates a log entry. |
| GET | `/api/admin/placements` | Latest 100 placements with related information. |
| POST | `/api/admin/placements` | Creates placement and updates linked workflow. See section 10. |
| PATCH | `/api/admin/placements/[id]` | Status, replacementReason and satisfactionNotes. |
| GET | `/api/admin/content` | Reviews, FAQs and service areas. |
| PATCH | `/api/admin/content` | Discriminator type is REVIEW_STATUS, REVIEW_CREATE, AREA_TOGGLE or FAQ_CREATE. |
| GET | `/api/admin/analytics` | range=today, 7d (default), 30d or all. Add export=csv for download. |
| GET | `/api/admin/audit-logs` | Staff action history for super administrators. |

**Example proposal.** After sharing the candidate, PATCH the lead's shortlist endpoint. Replace the match ID and choose a future time. The numeric offset avoids interpreting a Hyderabad appointment as UTC.

```json
{
  "match": "replace-with-match-id",
  "quote": "INR 6,000 per month for three sessions per week",
  "demo": "2030-06-10T17:30:00+05:30",
  "photo": false
}
```

## 9. Integrations

Use [.env.example](../.env.example) for the full variable list. Keep credentials in server-side configuration. Variables beginning with `NEXT_PUBLIC_` can reach browser code.

### OTP and WhatsApp

[OTP adapter](../src/lib/adapters/otp.ts) · Mobile numbers are normalized for Indian registration. The code lifetime is 10 minutes with a five-attempt limit. Consumption checks expiry, unused status and attempt count. A new challenge supersedes older proof for that mobile and purpose. The HTTP-only `tit_verified_<purpose>` cookie under `/api` identifies the verified record for 25 minutes. The server checks the latest record and its verification time.

- **Development** uses `OTP_PROVIDER=dev` outside production. Do not rely on preview codes for a live delivery test.
- **WhatsApp Cloud** uses `OTP_PROVIDER=whatsapp_cloud`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN` and the approved authentication template. Match the template name, language and copy-button configuration. A separate counselor template serves intake alerts.
- **Twilio Verify** uses `OTP_PROVIDER=twilio_verify`, account SID, auth token and channel. Configure separate `TWILIO_VERIFY_SERVICE_SID` and `TWILIO_PARENT_LOGIN_SERVICE_SID` values for forms and login.
- **Fallback** is configured with `OTP_FALLBACK_PROVIDER`. Check both configured providers and test each purpose. Readiness flags indicate configuration, not actual receipt.

### Alerts, documents and analytics

[Notifications](../src/lib/adapters/notifications.ts) use comma-separated `NOTIFICATION_PROVIDER` values. Configure `resend` with API key and sender, or `smtp` with host, port, secure flag, credentials and sender. Set `COUNSELOR_ALERT_EMAIL` and, for `whatsapp_cloud`, template settings. Calls, public WhatsApp links and WhatsApp alerts share the supportPhone constant in src/lib/constants.ts. The adapter can fall back to public support contacts. Verify the destination before testing. Browser WhatsApp links, provider alerts and stored communication summaries are three separate mechanisms.

[Storage](../src/lib/adapters/storage.ts) uses `LOCAL_STORAGE_DIR` for local files. For hosted environments use `STORAGE_PROVIDER=s3` or `r2`, bucket, region, access key ID and secret. Set the endpoint for R2. Keep the bucket private. Back up object keys and files alongside the database. Restoring PostgreSQL alone cannot recover document bytes.

First-party analytics writes to PostgreSQL. Optional Google integrations use `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `NEXT_PUBLIC_GTM_ID`. Check for duplicate instrumentation before comparing counts. Keep student details, document URLs, tokens and OTPs out of analytics metadata and exports.

## 10. Placements and replacements

[Placement creation](../src/app/api/admin/placements/route.ts) accepts requirementId, tutorId, agreedMonthlyFee, commissionType, commissionAmount, optional startDate and satisfactionNotes. The start defaults to the current time. The monthly fee, tutor expectation, private minimum and parent-facing quote are independent fields.

| Commission type | What to record |
|---|---|
| PERCENTAGE_FIRST_MONTH | Enter the calculated monetary amount. For an illustrative 20% on INR 6,000, enter 1200, not 20. |
| FLAT_FEE | Enter the agreed fixed commission in INR. |
| NONE | Enter zero for consistency. |

The handler stores the supplied integer amount. It does not calculate a percentage or collect payment. Creation sets placement `ACTIVE`, lead `CLASSES_STARTED`, and any matching pair to `SELECTED`, then records a lead communication and audit event. The match update can affect zero rows. Verify the chosen pair and demo agreement before recording a start. The writes are sequential. After a timeout inspect existing placements and linked statuses before retrying.

| Action | Placement effect | Lead effect |
|---|---|---|
| Parent requests replacement | Owned ACTIVE placement becomes REPLACEMENT_REQUESTED with trimmed reason of 1–400 characters | Parent action leaves lead status unchanged |
| Staff records replacement through [PATCH](../src/app/api/admin/placements/%5Bid%5D/route.ts) | REPLACEMENT_REQUESTED with reason | Reopens as VERIFIED and records an internal communication |
| Staff completes placement | COMPLETED | COMPLETED |
| Staff cancels placement | CANCELLED | No automatic reopen in this handler |

**Replacement handoff.** Check the request and prior start date, confirm the applicable terms with staff, then ensure the lead is reopened before rematching. Keep the former placement as history and check that the replacement has its own record. The README mentions seven days. Neither the parent action nor the staff update checks an elapsed seven-day window. Treat that interval as an operational policy requiring confirmation.

## 11. Authentication and data handling

| Identity | Proof | Lifetime and boundaries |
|---|---|---|
| Staff | [Auth helpers](../src/lib/auth.ts) use bcrypt password comparison and an HS256 JWT in `tit_admin_session` | 12 hours, HTTP-only, SameSite Lax, secure in production. Role is read from the signed token. Account changes may not affect an existing token immediately. |
| Parent | Random 32-byte token in `tit_parent`. Database stores its SHA-256 digest. | 8 hours. Server resolves an unexpired session and checks parent ownership. Logout deletes the session and cookie. |
| Tutor upload | Random 24-byte resume token plus tutor ID | Compared with the stored token on upload. Do not disclose it in tickets, analytics or public links. |
| Form verification | Purpose-specific browser proof linked to OTP record | 25 minutes after verification. It grants no staff or parent portal privileges. |

The staff schema contains `twoFactorEnabled`, but the login handler checks email and password without a second-factor challenge. The production auth helper requires a secret of at least 24 characters. The launch script requires at least 32 and rejects a development prefix. Use a unique secret meeting the stricter check.

[Rate limits](../src/lib/rate-limit.ts) use Upstash Redis when configured and fall back to process memory on failure. Local counters are instance-specific. Check the proxy’s forwarded address configuration before interpreting IP limits.

| Operation | Limit per IP | Window |
|---|---:|---:|
| Send OTP | 12, plus 5 per mobile | 10 min |
| Verify OTP | 20 | 10 min |
| Lead submission or staff login | 10 each | 15 min |
| Tutor registration | 8 | 15 min |
| Document upload | 20 | 15 min |
| Contact / subscribe | 8 / 10 | 10 min |
| Analytics batches | 180 | 1 min |

[Turnstile](../src/lib/turnstile.ts) needs both the public widget key and server secret. Without the secret the verification helper skips the check. A secret without a working widget can block legitimate submissions. Test forms after configuration changes.

**Review checklist.** Check authorization in handlers as well as pages. Test ownership with two distinct parents. Confirm hidden matches, unshared images and private documents stay inaccessible to the other account. Inspect audit records after staff changes. Limit access to database snapshots, CSVs, local drafts and backups because they can contain family contact details and student information.

## 12. Deployment and maintenance

### Local setup

Work from the repository root with Node.js, npm and PostgreSQL available. Docker Compose is optional if a separate development PostgreSQL server is available. Read [AGENTS.md](../AGENTS.md) before changing application code and use the installed Next.js guides under `node_modules/next/dist/docs/` for this version.

```powershell
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
docker compose up -d
```

Configure the local database URL, development session secret, seed account and providers in `.env`. Check the target database before running schema or seed commands. The following bootstrap assumes a disposable local database.

```powershell
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Open [local homepage](http://localhost:3000), [health](http://localhost:3000/api/health) and [admin login](http://localhost:3000/admin/login). Use the configured seed credentials. `npm run db:studio` opens Prisma Studio. `npm run db:migrate` invokes Prisma migrate dev for development work. Inspect generated SQL before adopting schema changes.

### Verification

In another PowerShell terminal with the development server running, use isolated test data and development delivery settings. The integration script calls write endpoints.

```powershell
npm run typecheck
npm run test:unit
$env:BASE_URL = "http://localhost:3000"
npx tsx tests/integration/smoke.ts
npm run build
```

| Suite | Coverage |
|---|---|
| [Core](../tests/unit/core.test.ts) | URL handling, mobile normalization, matching, validation, document signatures, behavioral metrics, throttling and Turnstile |
| [Portal](../tests/unit/portal.test.ts) | Dedicated login challenge, separate Twilio services and visibility predicates |
| [WhatsApp](../tests/unit/whatsapp.test.ts) | Template request and stored verification evidence |
| [Dialogue](../tests/unit/dialogue.test.ts) | Audio and cue consistency, speaker sequence and interactions |
| [Smoke](../tests/integration/smoke.ts) | Running server and database, health, protected endpoints and intake checks |

### Release procedure

1. Review [deployment notes](DEPLOYMENT_AND_NEXT_STEPS.md) and [parent portal release](PARENT_PORTAL_RELEASE.md). The latter records a WhatsApp delivery blocker on 16 December 2026. Recheck the intended environment before treating that historical observation as current.
2. Set deployment variables in the intended environment. Run `npm run check:launch` with variables available to the process. It checks HTTPS origin, business mailboxes, approved fees/refund terms and tutor references, secret, database, Redis, provider and storage configuration. It does not contact providers.
3. Back up PostgreSQL and private storage and verify the restore procedure. Compare the target schema with [schema.prisma](../prisma/schema.prisma). Review changes on a staging copy first.
4. `npm run build` runs Prisma generation, Next build and then the portal schema script. **The final script can write to the database** when both `APPLY_PORTAL_SCHEMA=1` and `VERCEL_ENV=production` are set. Otherwise it skips this work.
5. When opted in, an empty database uses generated creation SQL. An existing database with ParentProfile and Match, no ParentSession and none of the four new Match fields receives the incremental SQL. Other states proceed to verification. A partially applied schema may fail verification and require a reviewed repair. Do not reset a populated database to fix drift.
6. Verify the login enum, session table and demoAt, parentQuote, sharePhoto and confirmedAt fields through the health route. Check OTP readiness separately. For a self-hosted production build, `npm start` serves the built application.
7. Test real receipt on authorized numbers for all three OTP purposes, counselor alert delivery, private upload and staff retrieval. Run the end-to-end checks below and record outcomes without storing codes or private files in the release report.

### Acceptance and incident checks

| Symptom or test | Inspect first | Expected outcome or next action |
|---|---|---|
| Homepage renders but health fails | DATABASE_URL, deployment logs and portal schema | Health returns 200 only after the database query succeeds. |
| OTP flags are true but no code arrives | Recipient, template approval, sender, provider logs and limits | Verify actual receipt and expiry. Avoid repeated sends that invalidate the previous challenge. |
| Lead submitted twice | Mobile, grade, status and creation time | Same reference within the duplicate window. Confirm one requirement in the CRM. |
| Tutor missing from suggestions | Status and active filters | Remove filters and check the pending pool before changing scoring. |
| Shared tutor missing from parent portal | Parent ownership, match status, OTP, consent and all required document reviews | Correct missing evidence or sharing status. Recheck with a second parent account. |
| Demo confirmation fails | Latest quote, version, time and prior confirmation | Reload current terms. A changed or past demo cannot be confirmed using stale data. |
| Document row exists but file fails | Storage provider, bucket, object key and permissions | Restore the correct private object. Keep the bucket private. |
| Parent requested replacement but lead still shows classes started | Placement status and staff activity | Follow the staff reopening process in section 10. |
| Timeout creating a placement | Existing placement, selected match, lead status and logs | Reconcile partial writes before submitting again. |

**Rollback and upkeep.** If a release fails, preserve logs and identify whether data changed before reverting application code. Check that the previous version can use the current schema. Recover data from a tested backup only after reconciling subsequent writes. Periodically review overdue leads, pending documents, failed alerts, replacement requests and access permissions. Update this guide whenever routes, score weights, eligibility, role checks, environment requirements or schema behavior change.
