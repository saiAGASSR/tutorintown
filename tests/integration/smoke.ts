/**
 * End-to-end API smoke test against a running Tutor In Town server + PostgreSQL.
 * Usage: BASE_URL=http://localhost:3000 npx tsx tests/integration/smoke.ts
 */
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL || "http://localhost:3000";

async function run() {
  // 1. Health check
  const healthRes = await fetch(`${BASE}/api/health`);
  const health = await healthRes.json();
  assert.equal(healthRes.status, 200, `Health failed: ${JSON.stringify(health)}`);
  assert.equal(health.ok, true);

  // 2. Public pages return 200
  for (const path of [
    "/",
    "/find-a-tutor",
    "/become-a-tutor",
    "/services",
    "/areas",
    "/areas/hyderabad/kondapur",
    "/tutors/maths-tutors-in-hyderabad",
    "/faq",
    "/contact",
    "/legal/privacy-policy",
    "/sitemap.xml",
    "/robots.txt",
  ]) {
    const res = await fetch(`${BASE}${path}`);
    assert.equal(res.status, 200, `Expected 200 for ${path}, got ${res.status}`);
  }

  // 3. Unauthenticated admin API access must fail (401)
  const unauthLeads = await fetch(`${BASE}/api/admin/leads`);
  assert.equal(unauthLeads.status, 401);

  const unauthDocs = await fetch(`${BASE}/api/admin/documents/fake-id`);
  assert.equal(unauthDocs.status, 401);

  // 4. Send & Verify OTP + Create Parent Lead
  const mobile = `98${Math.floor(10000000 + Math.random() * 89999999)}`;
  const otpSendRes = await fetch(`${BASE}/api/otp/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mobile, purpose: "PARENT_LEAD" }),
  });
  const otpSend = await otpSendRes.json();
  assert.equal(otpSendRes.status, 200);
  assert.ok(otpSend.devPreviewCode, "Expected devPreviewCode in dev mode");

  const leadRes = await fetch(`${BASE}/api/leads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      parentName: "Smoke Test Parent",
      mobile,
      whatsapp: mobile,
      preferredContact: "WHATSAPP",
      classGrade: "Class 9",
      board: "CBSE",
      subjects: ["Mathematics", "Science"],
      teachingMode: "STUDENT_HOME",
      city: "Hyderabad",
      locality: "Kondapur",
      preferredDays: ["Mon", "Wed", "Fri"],
      timeSlots: ["Evening 1 (4 PM - 6 PM)"],
      feeRangeMax: 8000,
      feeUnit: "MONTHLY",
      privacyConsent: true,
      otpCode: otpSend.devPreviewCode,
    }),
  });
  const leadJson = await leadRes.json();
  assert.equal(leadRes.status, 201, `Lead creation failed: ${JSON.stringify(leadJson)}`);
  assert.ok(leadJson.referenceCode.startsWith("TIT-L-"));

  // 5. Admin Login + Match Suggestions check
  const loginRes = await fetch(`${BASE}/api/admin/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.SEED_ADMIN_EMAIL || "admin@tutorintown.in",
      password: process.env.SEED_ADMIN_PASSWORD || "ChangeMe@2026!",
    }),
  });
  assert.equal(loginRes.status, 200);
  const setCookie = loginRes.headers.get("set-cookie");
  assert.ok(setCookie, "Expected session cookie on login");

  const leadsAdminRes = await fetch(`${BASE}/api/admin/leads?q=${leadJson.referenceCode}`, {
    headers: { cookie: setCookie.split(";")[0] },
  });
  assert.equal(leadsAdminRes.status, 200);
  const leadsAdminData = await leadsAdminRes.json();
  assert.equal(leadsAdminData.leads.length, 1);

  const createdLeadId = leadsAdminData.leads[0].id;
  const matchRes = await fetch(
    `${BASE}/api/admin/leads/${createdLeadId}/match-suggestions`,
    { headers: { cookie: setCookie.split(";")[0] } }
  );
  assert.equal(matchRes.status, 200);
  const matchData = await matchRes.json();
  assert.ok(Array.isArray(matchData.suggestions) && matchData.suggestions.length >= 1);

  // 6. Tutor Registration + Private Document Upload + Admin RBAC Document Stream
  const tutorMobile = `97${Math.floor(10000000 + Math.random() * 89999999)}`;
  const tutorOtpRes = await fetch(`${BASE}/api/otp/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mobile: tutorMobile, purpose: "TUTOR_REG" }),
  });
  const tutorOtp = await tutorOtpRes.json();
  assert.equal(tutorOtpRes.status, 200);

  const tutorRes = await fetch(`${BASE}/api/tutors`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "Smoke Test Tutor",
      mobile: tutorMobile,
      whatsapp: tutorMobile,
      email: `tutor.${tutorMobile}@example.com`,
      gender: "Female",
      city: "Hyderabad",
      locality: "Kondapur",
      reachableLocalities: ["Kondapur", "Madhapur"],
      maxTravelKm: 6,
      teachingModes: ["STUDENT_HOME", "ONLINE"],
      highestQualification: "M.Sc. Physics",
      subjects: ["Physics", "Mathematics"],
      grades: ["Class 9", "Class 10 (Board)"],
      boards: ["CBSE"],
      languages: ["English", "Telugu"],
      totalExpYears: 4,
      availableDays: ["Mon", "Wed", "Fri"],
      availableTimeSlots: ["Evening 1 (4 PM - 6 PM)"],
      shortBio: "Dedicated Physics and Mathematics tutor for CBSE students in Kondapur.",
      consentAccepted: true,
      otpCode: tutorOtp.devPreviewCode,
    }),
  });
  const tutorJson = await tutorRes.json();
  assert.equal(tutorRes.status, 201, `Tutor creation failed: ${JSON.stringify(tutorJson)}`);
  assert.ok(tutorJson.resumeToken);

  const pdfBytes = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF");
  const form = new FormData();
  form.append("docType", "GOVT_ID");
  form.append("file", new Blob([pdfBytes], { type: "application/pdf" }), "id-proof.pdf");

  const uploadRes = await fetch(`${BASE}/api/tutors/${tutorJson.tutorId}/documents`, {
    method: "POST",
    headers: { "x-resume-token": tutorJson.resumeToken },
    body: form,
  });
  const uploadJson = await uploadRes.json();
  assert.equal(uploadRes.status, 201, `Doc upload failed: ${JSON.stringify(uploadJson)}`);

  // Unauthenticated cannot fetch document
  const docUnauth = await fetch(`${BASE}/api/admin/documents/${uploadJson.document.id}`);
  assert.equal(docUnauth.status, 401);

  // Authenticated admin can stream document
  const docAuth = await fetch(`${BASE}/api/admin/documents/${uploadJson.document.id}`, {
    headers: { cookie: setCookie.split(";")[0] },
  });
  assert.equal(docAuth.status, 200);
  const streamedText = await docAuth.text();
  assert.ok(streamedText.startsWith("%PDF-1.4"));

  // 7. Analytics Tracking + Client Subscription + Admin Analytics API
  const trackRes = await fetch(`${BASE}/api/analytics/track`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      events: [
        {
          visitorId: "v_smoke_1234",
          sessionId: "s_smoke_1234",
          eventType: "PAGE_VIEW",
          pagePath: "/find-a-tutor",
          deviceType: "desktop",
          utmSource: "smoke_test",
        },
        {
          visitorId: "v_smoke_1234",
          sessionId: "s_smoke_1234",
          eventType: "FORM_START",
          pagePath: "/find-a-tutor",
          metadata: { form: "parent_lead" },
        },
        {
          visitorId: "v_smoke_1234",
          sessionId: "s_smoke_1234",
          eventType: "PAGE_EXIT",
          pagePath: "/find-a-tutor",
          durationMs: 32000,
          scrollPct: 75,
        },
      ],
    }),
  });
  assert.equal(trackRes.status, 200);

  const subRes = await fetch(`${BASE}/api/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: `smoke.${Date.now()}@example.com`,
      role: "PARENT",
      sourcePage: "/",
    }),
  });
  assert.equal(subRes.status, 201);

  const analyticsUnauth = await fetch(`${BASE}/api/admin/analytics?range=7d`);
  assert.equal(analyticsUnauth.status, 401);

  const analyticsAuth = await fetch(`${BASE}/api/admin/analytics?range=7d`, {
    headers: { cookie: setCookie.split(";")[0] },
  });
  assert.equal(analyticsAuth.status, 200);
  const analyticsData = await analyticsAuth.json();
  assert.ok(analyticsData.overview.pageViews >= 1);
  assert.ok(analyticsData.subscriptions.subscribersCount >= 1);

  console.log("All integration smoke checks passed!");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
