import test from "node:test";
import assert from "node:assert/strict";
import { evaluateTutorMatch } from "../../src/lib/matching";
import {
  normalizeIndianMobile,
  parentRequirementSchema,
  tutorRegistrationSchema,
} from "../../src/lib/validation";
import { hasValidMagicSignature } from "../../src/lib/adapters/storage";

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
