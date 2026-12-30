import { registrationOtpEnabled } from "@/lib/registration-otp";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { tutorRegistrationSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { hasRecentVerifiedOtp, verifyAndConsumeOtp } from "@/lib/adapters/otp";
import { generateReferenceCode, generateResumeToken } from "@/lib/reference";
import { notifyNewTutorReceived } from "@/lib/adapters/notifications";
import { verifyTurnstileToken } from "@/lib/turnstile";

function optionalNumber(val: number | "" | undefined): number | null {
  return typeof val === "number" && !Number.isNaN(val) ? val : null;
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = await checkRateLimit(`tutor:create:${ip}`, 8, 15 * 60 * 1000);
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

  const parsed = tutorRegistrationSchema.safeParse(body);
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
    return NextResponse.json({ ok: true });
  }

  const turnstile = await verifyTurnstileToken(data.turnstileToken, ip);
  if (!turnstile.ok) {
    return NextResponse.json(
      { error: turnstile.error || "Human verification failed" },
      { status: 400 }
    );
  }

  if (registrationOtpEnabled) {
    const recentlyVerified = await hasRecentVerifiedOtp(data.mobile, "TUTOR_REG");
    if (!recentlyVerified) {
      const otpResult = await verifyAndConsumeOtp(
        data.mobile,
        "TUTOR_REG",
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

  const existing = await prisma.tutorProfile.findUnique({
    where: { mobile: data.mobile },
    select: { id: true, referenceCode: true, status: true },
  });

  if (existing) {
    return NextResponse.json(
      {
        error: `A tutor profile with this mobile number already exists. Reach out on WhatsApp if you need to update documents or profile details.`,
      },
      { status: 409 }
    );
  }

  const referenceCode = generateReferenceCode("T");
  const resumeToken = generateResumeToken();

  const tutor = await prisma.tutorProfile.create({
    data: {
      referenceCode,
      resumeToken,
      fullName: data.fullName,
      mobile: data.mobile,
      whatsapp: data.whatsapp,
      email: data.email,
      gender: data.gender,
      dateOfBirth: data.dateOfBirth || null,
      city: data.city,
      locality: data.locality,
      pincode: data.pincode || null,
      reachableLocalities:
        data.reachableLocalities.length > 0
          ? data.reachableLocalities
          : [data.locality],
      maxTravelKm: data.maxTravelKm,
      teachingModes: data.teachingModes,
      highestQualification: data.highestQualification,
      collegeUniversity: data.collegeUniversity || null,
      graduationYear: optionalNumber(data.graduationYear),
      certifications: data.certifications,
      currentOccupation: data.currentOccupation || null,
      subjects: data.subjects,
      grades: data.grades,
      boards: data.boards,
      competitiveExams: data.competitiveExams,
      languages: data.languages,
      specializations: data.specializations || null,
      totalExpYears: data.totalExpYears,
      homeTuitionExpYears: data.homeTuitionExpYears,
      onlineExpYears: data.onlineExpYears,
      previousInstitutions: data.previousInstitutions || null,
      availableDays: data.availableDays,
      availableTimeSlots: data.availableTimeSlots,
      startAvailability: data.startAvailability,
      expectedFeeMin: optionalNumber(data.expectedFeeMin),
      expectedFeeMax: optionalNumber(data.expectedFeeMax),
      feeUnit: data.feeUnit,
      internalMinFee: optionalNumber(data.internalMinFee),
      shortBio: data.shortBio,
      methodology: data.methodology || null,
      preferredStudentType: data.preferredStudentType || null,
      consentAccepted: data.consentAccepted,
      otpVerifiedAt: registrationOtpEnabled ? new Date() : null,
      status: "VERIFICATION_PENDING",
    },
  });

  await prisma.communicationLog.create({
    data: {
      entityType: "TUTOR",
      entityId: tutor.id,
      channel: "SYSTEM",
      direction: "INTERNAL",
      summary: `Tutor application ${referenceCode} created (${data.locality}, ${data.subjects.join(", ")}). Pending document upload.`,
    },
  });

  await notifyNewTutorReceived({
    tutorId: tutor.id,
    referenceCode,
    fullName: data.fullName,
    mobile: data.mobile,
    locality: data.locality,
    subjects: data.subjects,
  });

  return NextResponse.json(
    {
      ok: true,
      tutorId: tutor.id,
      referenceCode: tutor.referenceCode,
      resumeToken: tutor.resumeToken,
    },
    { status: 201 }
  );
}
