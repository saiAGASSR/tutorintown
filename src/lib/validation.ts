import { z } from "zod";

import { registrationOtpEnabled } from "./registration-otp";

const registrationCode = registrationOtpEnabled
  ? z.string().trim().regex(/^\d{6}$/, "Verify your mobile number with the 6-digit OTP")
  : z.string().default("");

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export const indianMobileSchema = z
  .string()
  .trim()
  .regex(/^[+\d() -]+$/, "Enter a valid 10-digit Indian mobile number")
  .transform(normalizeIndianMobile)
  .refine((v) => /^[6-9]\d{9}$/.test(v), {
    message: "Enter a valid 10-digit Indian mobile number",
  });

export const teachingModeEnum = z.enum([
  "STUDENT_HOME",
  "TUTOR_HOME",
  "ONLINE",
  "HYBRID",
]);

export const feeUnitEnum = z.enum(["MONTHLY", "HOURLY"]);

export const sendOtpSchema = z.object({
  mobile: indianMobileSchema,
  purpose: z.enum(["PARENT_LEAD", "TUTOR_REG", "PARENT_LOGIN"]),
});

export const verifyOtpSchema = z.object({
  mobile: indianMobileSchema,
  purpose: z.enum(["PARENT_LEAD", "TUTOR_REG", "PARENT_LOGIN"]),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit verification code"),
});

export const parentRequirementSchema = z.object({
  parentName: z.string().trim().min(2, "Parent/guardian name is required").max(80),
  mobile: indianMobileSchema,
  whatsapp: indianMobileSchema,
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  preferredContact: z.enum(["WHATSAPP", "CALL", "EMAIL"]).default("WHATSAPP"),
  marketingConsent: z.boolean().default(false),

  studentName: z.string().trim().max(80).optional().or(z.literal("")),
  studentAge: z.coerce.number().int().min(3).max(30).optional().or(z.literal("")),
  studentGender: z.string().trim().max(24).optional().or(z.literal("")),
  schoolName: z.string().trim().max(120).optional().or(z.literal("")),

  classGrade: z.string().trim().min(1, "Select class or grade"),
  board: z.string().trim().min(1, "Select academic board"),
  subjects: z.array(z.string().trim().min(1)).min(1, "Select at least one subject"),
  currentLevel: z.string().trim().max(40).optional().or(z.literal("")),
  topicsNotes: z.string().trim().max(500).optional().or(z.literal("")),
  examTarget: z.string().trim().max(120).optional().or(z.literal("")),

  teachingMode: teachingModeEnum,
  city: z.string().trim().min(2).max(60).default("Hyderabad"),
  locality: z.string().trim().min(2, "Locality/area is required").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit pincode")
    .optional()
    .or(z.literal("")),
  approxLandmark: z.string().trim().max(120).optional().or(z.literal("")),

  startDate: z.string().trim().max(40).optional().or(z.literal("")),
  preferredDays: z.array(z.string()).default([]),
  timeSlots: z.array(z.string()).min(1, "Select at least one preferred time slot"),
  sessionsPerWeek: z.coerce.number().int().min(1).max(7).default(5),
  sessionDurationMins: z.coerce.number().int().min(30).max(180).default(60),

  feeRangeMin: z.coerce.number().int().min(0).max(100000).optional().or(z.literal("")),
  feeRangeMax: z.coerce.number().int().min(0).max(200000).optional().or(z.literal("")),
  feeUnit: feeUnitEnum.default("MONTHLY"),
  tutorGenderPref: z.string().trim().max(30).optional().or(z.literal("")),
  languagePref: z.string().trim().max(40).optional().or(z.literal("")),
  additionalNotes: z.string().trim().max(600).optional().or(z.literal("")),

  privacyConsent: z.literal(true, {
    errorMap: () => ({ message: "Please accept the privacy and contact terms" }),
  }),
  otpCode: registrationCode,

  utmSource: z.string().trim().max(100).optional(),
  utmMedium: z.string().trim().max(100).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
  referrerUrl: z.string().trim().max(300).optional(),
  landingPage: z.string().trim().max(300).optional(),
  turnstileToken: z.string().trim().max(2048).optional(),
  honeypot: z.string().max(0).optional(),
});

export const tutorRegistrationSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(80),
  mobile: indianMobileSchema,
  whatsapp: indianMobileSchema,
  email: z.string().trim().email("Enter a valid email address").or(z.literal("")).default(""),
  gender: z.enum(["Female", "Male", "Other", "Prefer not to say"], { errorMap: () => ({ message: "Choose a gender option." }) }),
  dateOfBirth: z.string().trim().max(30).optional().or(z.literal("")),

  city: z.string().trim().min(2).max(60).default("Hyderabad"),
  locality: z.string().trim().min(2, "Home locality is required").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit pincode")
    .optional()
    .or(z.literal("")),
  reachableLocalities: z.array(z.string().trim()).default([]),
  maxTravelKm: z.coerce.number().int().min(0).max(50).default(5),
  teachingModes: z.array(teachingModeEnum).default([]),

  highestQualification: z.string().trim().max(120).default(""),
  collegeUniversity: z.string().trim().max(140).optional().or(z.literal("")),
  graduationYear: z.coerce.number().int().min(1970).max(2030).optional().or(z.literal("")),
  certifications: z.array(z.string().trim()).default([]),
  currentOccupation: z.string().trim().max(100).optional().or(z.literal("")),

  subjects: z.array(z.string().trim().min(1)).min(1, "Select at least one subject"),
  grades: z.array(z.string().trim().min(1)).min(1, "Select at least one class/grade"),
  boards: z.array(z.string().trim().min(1)).default([]),
  competitiveExams: z.array(z.string().trim()).default([]),
  languages: z.array(z.string().trim().min(1)).default([]),
  specializations: z.string().trim().max(300).optional().or(z.literal("")),

  totalExpYears: z.coerce.number().min(0, "Enter 0 to 50 years.").max(50, "Enter 0 to 50 years.").default(0),
  homeTuitionExpYears: z.coerce.number().min(0).max(50).default(0),
  onlineExpYears: z.coerce.number().min(0).max(50).default(0),
  previousInstitutions: z.string().trim().max(300).optional().or(z.literal("")),

  availableDays: z.array(z.string()).default([]),
  availableTimeSlots: z.array(z.string()).min(1, "Select available time slots"),
  startAvailability: z.string().trim().max(40).default("Immediate"),

  expectedFeeMin: z.coerce.number().int().min(0).max(100000).optional().or(z.literal("")),
  expectedFeeMax: z.coerce.number().int().min(0).max(200000).optional().or(z.literal("")),
  feeUnit: feeUnitEnum.default("HOURLY"),
  internalMinFee: z.coerce.number().int().min(0).max(100000).optional().or(z.literal("")),

  shortBio: z.string().trim().max(800).optional(),
  methodology: z.string().trim().max(500).optional().or(z.literal("")),
  preferredStudentType: z.string().trim().max(200).optional().or(z.literal("")),

  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: "Please confirm your details and consent to contact." }),
  }),
  otpCode: registrationCode,
  turnstileToken: z.string().trim().max(2048).optional(),
  honeypot: z.string().max(0).optional(),
});

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2).max(80),
  mobile: indianMobileSchema,
  email: z.string().trim().email().optional().or(z.literal("")),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(1500),
  turnstileToken: z.string().trim().max(2048).optional(),
  honeypot: z.string().max(0).optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
});

export const leadUpdateSchema = z.object({
  status: z
    .enum([
      "NEW",
      "CONTACTED",
      "VERIFIED",
      "TUTORS_SHORTLISTED",
      "PARENT_REVIEWING",
      "TUTOR_CONFIRMED",
      "CLASSES_STARTED",
      "COMPLETED",
      "LOST",
    ])
    .optional(),
  lostReason: z.string().trim().max(200).optional().nullable(),
  assignedStaffId: z.string().trim().optional().nullable(),
  nextFollowUpAt: z.string().datetime().optional().nullable(),
  additionalNotes: z.string().trim().max(1000).optional().nullable(),
});

export const tutorUpdateSchema = z.object({
  status: z
    .enum([
      "APPLIED",
      "UNDER_REVIEW",
      "VERIFICATION_PENDING",
      "APPROVED",
      "ACTIVE",
      "INACTIVE",
      "REJECTED",
    ])
    .optional(),
  verificationNotes: z.string().trim().max(1000).optional().nullable(),
  rating: z.coerce.number().min(1).max(5).optional(),
});

export const shortlistTutorSchema = z.object({
  tutorId: z.string().min(1),
  status: z
    .enum([
      "SHORTLISTED",
      "CONTACTED",
      "TUTOR_ACCEPTED",
      "TUTOR_DECLINED",
      "SHARED_WITH_PARENT",
      "SELECTED",
    ])
    .optional(),
  tutorResponseNote: z.string().trim().max(400).optional(),
});

export const communicationCreateSchema = z.object({
  entityType: z.enum(["LEAD", "TUTOR", "PLACEMENT"]),
  entityId: z.string().min(1),
  channel: z.enum(["CALL", "WHATSAPP", "EMAIL", "SYSTEM"]),
  direction: z.enum(["OUTBOUND", "INBOUND", "INTERNAL"]).default("OUTBOUND"),
  summary: z.string().trim().min(3).max(1000),
});

export const placementCreateSchema = z.object({
  requirementId: z.string().min(1),
  tutorId: z.string().min(1),
  agreedMonthlyFee: z.coerce.number().int().min(500).max(200000),
  commissionType: z.enum(["PERCENTAGE_FIRST_MONTH", "FLAT_FEE", "NONE"]),
  commissionAmount: z.coerce.number().int().min(0).max(200000),
  startDate: z.string().optional(),
  satisfactionNotes: z.string().trim().max(500).optional(),
});

export const placementUpdateSchema = z.object({
  status: z
    .enum(["ACTIVE", "COMPLETED", "REPLACEMENT_REQUESTED", "CANCELLED"])
    .optional(),
  replacementReason: z.string().trim().max(400).optional().nullable(),
  satisfactionNotes: z.string().trim().max(500).optional().nullable(),
});

export const ANALYTICS_EVENT_TYPES = [
  "PAGE_VIEW",
  "PAGE_EXIT",
  "SCROLL_DEPTH",
  "CTA_CLICK",
  "WHATSAPP_CLICK",
  "CALL_CLICK",
  "FORM_START",
  "FORM_STEP",
  "FORM_ABANDON",
  "FORM_SUBMIT",
  "OTP_SENT",
  "OTP_VERIFIED",
  "DOC_UPLOADED",
  "FAQ_TOGGLE",
] as const;

export const analyticsEventItemSchema = z.object({
  visitorId: z.string().trim().min(6).max(64),
  sessionId: z.string().trim().min(6).max(64),
  eventType: z.enum(ANALYTICS_EVENT_TYPES),
  pagePath: z.string().trim().min(1).max(200),
  pageTitle: z.string().trim().max(160).optional(),
  elementId: z.string().trim().max(80).optional(),
  elementText: z.string().trim().max(120).optional(),
  durationMs: z.coerce.number().int().min(0).max(1800000).optional(),
  scrollPct: z.coerce.number().int().min(0).max(100).optional(),
  deviceType: z.enum(["mobile", "tablet", "desktop"]).optional(),
  referrer: z.string().trim().max(300).optional(),
  utmSource: z.string().trim().max(100).optional(),
  utmMedium: z.string().trim().max(100).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
  metadata: z
    .record(z.union([z.string().max(120), z.number(), z.boolean()]))
    .optional(),
});

export const analyticsTrackBatchSchema = z.object({
  events: z.array(analyticsEventItemSchema).min(1).max(25),
});

export const subscribeSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
    mobile: z
      .string()
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((v) => (v ? normalizeIndianMobile(v) : ""))
      .refine((v) => v === "" || /^[6-9]\d{9}$/.test(v), {
        message: "Enter a valid 10-digit Indian mobile number",
      }),
    role: z.enum(["PARENT", "TUTOR"]).default("PARENT"),
    locality: z.string().trim().max(80).optional().or(z.literal("")),
    sourcePage: z.string().trim().max(160).optional(),
    utmSource: z.string().trim().max(100).optional(),
    honeypot: z.string().max(0).optional(),
  })
  .refine((d) => Boolean(d.email) || Boolean(d.mobile), {
    message: "Enter an email address or 10-digit mobile number",
  });
