import { registrationOtpEnabled } from "@/lib/registration-otp";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parentRequirementSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { hasRecentVerifiedOtp, verifyAndConsumeOtp } from "@/lib/adapters/otp";
import { calculateSlaDueAt, generateReferenceCode } from "@/lib/reference";
import { notifyNewLeadReceived } from "@/lib/adapters/notifications";
import { BRAND } from "@/lib/constants";
import { verifyTurnstileToken } from "@/lib/turnstile";

function optionalNumber(val: number | "" | undefined): number | null {
  return typeof val === "number" && !Number.isNaN(val) ? val : null;
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = await checkRateLimit(`lead:create:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = parentRequirementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Please complete all required fields",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.honeypot) {
    return NextResponse.json({ ok: true, referenceCode: "TIT-L-RECEIVED" });
  }

  const turnstile = await verifyTurnstileToken(data.turnstileToken, ip);
  if (!turnstile.ok) {
    return NextResponse.json(
      { error: turnstile.error || "Human verification failed" },
      { status: 400 }
    );
  }

  if (registrationOtpEnabled) {
    const recentlyVerified = await hasRecentVerifiedOtp(data.mobile, "PARENT_LEAD");
    if (!recentlyVerified) {
      const otpResult = await verifyAndConsumeOtp(
        data.mobile,
        "PARENT_LEAD",
        data.otpCode
      );
      if (!otpResult.valid) {
        return NextResponse.json(
          { requiresVerification: true, error: otpResult.reason || "Mobile OTP verification failed" },
          { status: 400 }
        );
      }
    }
  }

  // 24-hour deduplication: prevent accidental duplicate submissions for the same parent + grade
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const existingDuplicate = await prisma.tuitionRequirement.findFirst({
    where: {
      parent: { mobile: data.mobile },
      classGrade: data.classGrade,
      createdAt: { gt: since24h },
      status: { not: "LOST" },
    },
    select: { referenceCode: true, slaDueAt: true },
  });

  if (existingDuplicate) {
    return NextResponse.json({
      ok: true,
      duplicate: true,
      referenceCode: registrationOtpEnabled ? existingDuplicate.referenceCode : undefined,
      slaHours: BRAND.slaHours,
      message:
        "We already received a matching requirement from your mobile number in the last 24 hours. Please reach out on WhatsApp for updates.",
    });
  }

  const parent = await prisma.parentProfile.upsert({
    where: { mobile: data.mobile },
    update: registrationOtpEnabled ? {
      name: data.parentName,
      whatsapp: data.whatsapp,
      email: data.email || null,
      preferredContact: data.preferredContact,
      marketingConsent: data.marketingConsent,
    } : {},
    create: {
      name: data.parentName,
      mobile: data.mobile,
      whatsapp: data.whatsapp,
      email: data.email || null,
      preferredContact: data.preferredContact,
      marketingConsent: data.marketingConsent,
    },
  });

  const referenceCode = generateReferenceCode("L");
  const slaDueAt = calculateSlaDueAt();

  const created = await prisma.tuitionRequirement.create({
    data: {
      referenceCode,
      parentId: parent.id,
      studentName: data.studentName || null,
      studentAge: optionalNumber(data.studentAge),
      studentGender: data.studentGender || null,
      schoolName: data.schoolName || null,
      classGrade: data.classGrade,
      board: data.board,
      subjects: data.subjects,
      currentLevel: data.currentLevel || null,
      topicsNotes: data.topicsNotes || null,
      examTarget: data.examTarget || null,
      teachingMode: data.teachingMode,
      city: data.city,
      locality: data.locality,
      pincode: data.pincode || null,
      approxLandmark: data.approxLandmark || null,
      startDate: data.startDate || null,
      preferredDays: data.preferredDays,
      timeSlots: data.timeSlots,
      sessionsPerWeek: data.sessionsPerWeek,
      sessionDurationMins: data.sessionDurationMins,
      feeRangeMin: optionalNumber(data.feeRangeMin),
      feeRangeMax: optionalNumber(data.feeRangeMax),
      feeUnit: data.feeUnit,
      tutorGenderPref: data.tutorGenderPref || null,
      languagePref: data.languagePref || null,
      additionalNotes: data.additionalNotes || null,
      privacyConsent: data.privacyConsent,
      otpVerifiedAt: registrationOtpEnabled ? new Date() : null,
      status: "NEW",
      slaDueAt,
      utmSource: data.utmSource || null,
      utmMedium: data.utmMedium || null,
      utmCampaign: data.utmCampaign || null,
      referrerUrl: data.referrerUrl || null,
      landingPage: data.landingPage || null,
    },
  });

  await prisma.communicationLog.create({
    data: {
      entityType: "LEAD",
      entityId: created.id,
      channel: "SYSTEM",
      direction: "INTERNAL",
      summary: `Requirement ${referenceCode} submitted via web (${data.locality}, ${data.classGrade}, ${data.subjects.join(", ")}). ${registrationOtpEnabled ? "OTP verified." : "Mobile unverified."}`,
    },
  });

  await notifyNewLeadReceived({
    leadId: created.id,
    referenceCode,
    parentName: data.parentName,
    mobile: data.mobile,
    whatsapp: data.whatsapp,
    locality: data.locality,
    subjects: data.subjects,
    classGrade: data.classGrade,
    board: data.board,
    teachingMode: data.teachingMode,
  });

  return NextResponse.json(
    {
      ok: true,
      referenceCode,
      slaHours: BRAND.slaHours,
    },
    { status: 201 }
  );
}
