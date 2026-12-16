import { publicSiteUrl } from "../../src/lib/constants";
import test from "node:test";
import assert from "node:assert/strict";
import { evaluateTutorMatch } from "../../src/lib/matching";
import {
  analyticsTrackBatchSchema,
  normalizeIndianMobile,
  parentRequirementSchema,
  subscribeSchema,
  tutorRegistrationSchema,
} from "../../src/lib/validation";
import { hasValidMagicSignature } from "../../src/lib/adapters/storage";
import { computeBehaviorMetrics } from "../../src/lib/analytics-aggregate";
import { checkRateLimit } from "../../src/lib/rate-limit";
import { verifyTurnstileToken } from "../../src/lib/turnstile";

test("public URLs stay on the deployed origin unless configured with HTTPS", () => {
  for (const url of [undefined, "bad", "http://localhost:3000", "https://localhost", "https://127.0.0.1:8080", "https://[::1]"]) {
    assert.equal(publicSiteUrl(url), "https://tutorintown.vercel.app");
  }
  assert.equal(publicSiteUrl("https://tutors.example.org/home?x=1"), "https://tutors.example.org");
});

test("normalizeIndianMobile cleans +91 and leading zero", () => {
  assert.equal(normalizeIndianMobile("+91 98480-11001"), "9848011001");
  assert.equal(normalizeIndianMobile("09848011001"), "9848011001");
  assert.equal(normalizeIndianMobile("9848011001"), "9848011001");
});

test("evaluateTutorMatch scores strong local CBSE Maths match above 85", () => {
  const result = evaluateTutorMatch(
    {
      classGrade: "Class 9",
      board: "CBSE",
      subjects: ["Mathematics", "Science"],
      teachingMode: "STUDENT_HOME",
      city: "Hyderabad",
      locality: "Kondapur",
      preferredDays: ["Mon", "Wed", "Fri"],
      timeSlots: ["Evening 1 (4 PM - 6 PM)"],
      feeRangeMax: 800,
      feeUnit: "HOURLY",
      tutorGenderPref: "No Preference",
      languagePref: "English",
    },
    {
      id: "t1",
      referenceCode: "TIT-T-2026-1001",
      fullName: "Arjun Sharma",
      gender: "Male",
      city: "Hyderabad",
      locality: "Kondapur",
      reachableLocalities: ["Gachibowli"],
      maxTravelKm: 6,
      teachingModes: ["STUDENT_HOME", "ONLINE"],
      subjects: ["Mathematics", "Science", "Physics"],
      grades: ["Class 9", "Class 10 (Board)"],
      boards: ["CBSE", "ICSE"],
      languages: ["English", "Telugu"],
      availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      availableTimeSlots: ["Evening 1 (4 PM - 6 PM)"],
      totalExpYears: 5,
      internalMinFee: 600,
      expectedFeeMin: 600,
      feeUnit: "HOURLY",
      rating: 4.8,
      status: "APPROVED",
    }
  );

  assert.equal(result.score, 100);
  assert.equal(result.tier, "STRONG");
  assert.equal(result.warnings.length, 0);
});

test("evaluateTutorMatch flags mismatches and scores lower for non-matching tutor", () => {
  const result = evaluateTutorMatch(
    {
      classGrade: "Class 12 (Intermediate / +2)",
      board: "IB",
      subjects: ["Physics"],
      teachingMode: "STUDENT_HOME",
      city: "Hyderabad",
      locality: "Banjara Hills",
      preferredDays: ["Sat"],
      timeSlots: ["Morning (8 AM - 12 PM)"],
      feeRangeMax: 500,
      feeUnit: "HOURLY",
    },
    {
      id: "t2",
      referenceCode: "TIT-T-2026-1002",
      fullName: "Test Tutor",
      gender: "Female",
      city: "Hyderabad",
      locality: "LB Nagar",
      reachableLocalities: ["LB Nagar"],
      maxTravelKm: 3,
      teachingModes: ["ONLINE"],
      subjects: ["Telugu"],
      grades: ["Class 1 - 2"],
      boards: ["State / Telangana SSC"],
      languages: ["Telugu"],
      availableDays: ["Mon"],
      availableTimeSlots: ["Night (8 PM - 9:30 PM)"],
      totalExpYears: 1,
      internalMinFee: 700,
      feeUnit: "HOURLY",
      rating: 4.2,
      status: "APPROVED",
    }
  );

  assert.ok(result.score < 20);
  assert.equal(result.tier, "NEAR_MATCH");
  assert.ok(result.warnings.length >= 4);
});

test("parentRequirementSchema rejects invalid mobile and missing consent", () => {
  const parsed = parentRequirementSchema.safeParse({
    parentName: "Ramesh",
    mobile: "12345",
    whatsapp: "9848011001",
    classGrade: "Class 9",
    board: "CBSE",
    subjects: ["Mathematics"],
    teachingMode: "STUDENT_HOME",
    city: "Hyderabad",
    locality: "Kondapur",
    timeSlots: ["Evening 1 (4 PM - 6 PM)"],
    privacyConsent: false,
    otpCode: "123456",
  });
  assert.equal(parsed.success, false);
});

test("tutorRegistrationSchema validates full tutor payload", () => {
  const parsed = tutorRegistrationSchema.safeParse({
    fullName: "Priya Rao",
    mobile: "+91 9848012345",
    whatsapp: "9848012345",
    email: "priya@example.com",
    gender: "Female",
    city: "Hyderabad",
    locality: "Madhapur",
    reachableLocalities: ["Kondapur", "Madhapur"],
    maxTravelKm: 6,
    teachingModes: ["STUDENT_HOME", "ONLINE"],
    highestQualification: "M.Sc. Physics",
    subjects: ["Physics", "Mathematics"],
    grades: ["Class 9", "Class 10 (Board)"],
    boards: ["CBSE"],
    languages: ["English", "Telugu"],
    availableDays: ["Mon", "Wed", "Fri"],
    availableTimeSlots: ["Evening 1 (4 PM - 6 PM)"],
    shortBio: "Dedicated Physics mentor with 4 years of home tuition experience.",
    consentAccepted: true,
    otpCode: "654321",
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.mobile, "9848012345");
    assert.equal(tutorRegistrationSchema.safeParse({ ...parsed.data, consentAccepted: false }).success, false);
  }
});

test("hasValidMagicSignature validates PDF/PNG/JPEG and rejects plain text", () => {
  assert.equal(hasValidMagicSignature(Buffer.from("%PDF-1.7\n1 0 obj"), "application/pdf"), true);
  assert.equal(
    hasValidMagicSignature(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]), "image/png"),
    true
  );
  assert.equal(hasValidMagicSignature(Buffer.from("not actually a pdf"), "application/pdf"), false);
});

test("analyticsTrackBatchSchema & subscribeSchema validate events and subscriber inputs", () => {
  const trackParsed = analyticsTrackBatchSchema.safeParse({
    events: [
      {
        visitorId: "v_12345678",
        sessionId: "s_12345678",
        eventType: "PAGE_VIEW",
        pagePath: "/find-a-tutor",
        deviceType: "mobile",
      },
    ],
  });
  assert.equal(trackParsed.success, true);

  const subParsed = subscribeSchema.safeParse({
    email: "parent@example.com",
    role: "PARENT",
  });
  assert.equal(subParsed.success, true);

  const emptySub = subscribeSchema.safeParse({ email: "", mobile: "" });
  assert.equal(emptySub.success, false);
});

test("computeBehaviorMetrics aggregates views, funnels, scroll, and duration", () => {
  const now = new Date("2026-12-05T10:00:00.000Z");
  const metrics = computeBehaviorMetrics([
    {
      visitorId: "v1",
      sessionId: "s1",
      eventType: "PAGE_VIEW",
      pagePath: "/find-a-tutor",
      elementText: null,
      durationMs: null,
      scrollPct: null,
      deviceType: "mobile",
      referrer: null,
      utmSource: "instagram",
      metadata: null,
      createdAt: now,
    },
    {
      visitorId: "v1",
      sessionId: "s1",
      eventType: "FORM_START",
      pagePath: "/find-a-tutor",
      elementText: null,
      durationMs: null,
      scrollPct: null,
      deviceType: "mobile",
      referrer: null,
      utmSource: "instagram",
      metadata: { form: "parent_lead" },
      createdAt: now,
    },
    {
      visitorId: "v1",
      sessionId: "s1",
      eventType: "FORM_SUBMIT",
      pagePath: "/find-a-tutor",
      elementText: "Submitted",
      durationMs: null,
      scrollPct: null,
      deviceType: "mobile",
      referrer: null,
      utmSource: "instagram",
      metadata: { form: "parent_lead" },
      createdAt: now,
    },
    {
      visitorId: "v1",
      sessionId: "s1",
      eventType: "PAGE_EXIT",
      pagePath: "/find-a-tutor",
      elementText: null,
      durationMs: 45000,
      scrollPct: 80,
      deviceType: "mobile",
      referrer: null,
      utmSource: "instagram",
      metadata: null,
      createdAt: now,
    },
  ]);

  assert.equal(metrics.overview.pageViews, 1);
  assert.equal(metrics.overview.uniqueVisitors, 1);
  assert.equal(metrics.overview.avgDurationMs, 45000);
  assert.equal(metrics.overview.avgScrollPct, 80);
  assert.equal(metrics.parentFunnel.pageVisits, 1);
  assert.equal(metrics.parentFunnel.formStarts, 1);
  assert.equal(metrics.parentFunnel.submitted, 1);
});

test("checkRateLimit enforces limit and verifyTurnstileToken skips when unconfigured", async () => {
  const key = `unit:rl:${Date.now()}`;
  const r1 = await checkRateLimit(key, 2, 10_000);
  const r2 = await checkRateLimit(key, 2, 10_000);
  const r3 = await checkRateLimit(key, 2, 10_000);
  assert.equal(r1.allowed, true);
  assert.equal(r2.allowed, true);
  assert.equal(r3.allowed, false);

  delete process.env.TURNSTILE_SECRET_KEY;
  const t = await verifyTurnstileToken(undefined);
  assert.equal(t.ok, true);
});
