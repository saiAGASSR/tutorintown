import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { shortlistTutorSchema } from "@/lib/validation";
import { evaluateTutorMatch } from "@/lib/matching";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["SUPER_ADMIN", "LEAD_COUNSELOR"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = shortlistTutorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid shortlist payload" },
      { status: 400 }
    );
  }

  const [lead, tutor] = await Promise.all([
    prisma.tuitionRequirement.findUnique({ where: { id } }),
    prisma.tutorProfile.findUnique({ where: { id: parsed.data.tutorId } }),
  ]);

  if (!lead || !tutor) {
    return NextResponse.json(
      { error: "Lead or Tutor not found" },
      { status: 404 }
    );
  }

  const evaluation = evaluateTutorMatch(
    {
      classGrade: lead.classGrade,
      board: lead.board,
      subjects: lead.subjects,
      teachingMode: lead.teachingMode,
      city: lead.city,
      locality: lead.locality,
      preferredDays: lead.preferredDays,
      timeSlots: lead.timeSlots,
      feeRangeMax: lead.feeRangeMax,
      feeUnit: lead.feeUnit,
      tutorGenderPref: lead.tutorGenderPref,
      languagePref: lead.languagePref,
    },
    {
      id: tutor.id,
      referenceCode: tutor.referenceCode,
      fullName: tutor.fullName,
      gender: tutor.gender,
      city: tutor.city,
      locality: tutor.locality,
      reachableLocalities: tutor.reachableLocalities,
      maxTravelKm: tutor.maxTravelKm,
      teachingModes: tutor.teachingModes,
      subjects: tutor.subjects,
      grades: tutor.grades,
      boards: tutor.boards,
      languages: tutor.languages,
      availableDays: tutor.availableDays,
      availableTimeSlots: tutor.availableTimeSlots,
      totalExpYears: tutor.totalExpYears,
      internalMinFee: tutor.internalMinFee,
      expectedFeeMin: tutor.expectedFeeMin,
      feeUnit: tutor.feeUnit,
      rating: tutor.rating,
      status: tutor.status,
    }
  );

  const nextMatchStatus = parsed.data.status || "SHORTLISTED";

  const match = await prisma.match.upsert({
    where: {
      requirementId_tutorId: {
        requirementId: lead.id,
        tutorId: tutor.id,
      },
    },
    update: {
      score: evaluation.score,
      scoreBreakdown: evaluation.breakdown as unknown as Prisma.InputJsonValue,
      status: nextMatchStatus,
      ...(parsed.data.tutorResponseNote !== undefined
        ? { tutorResponseNote: parsed.data.tutorResponseNote }
        : {}),
    },
    create: {
      requirementId: lead.id,
      tutorId: tutor.id,
      score: evaluation.score,
      scoreBreakdown: evaluation.breakdown as unknown as Prisma.InputJsonValue,
      status: nextMatchStatus,
      tutorResponseNote: parsed.data.tutorResponseNote || null,
      shortlistedById: auth.session.userId,
    },
  });

  if (["NEW", "CONTACTED", "VERIFIED"].includes(lead.status)) {
    await prisma.tuitionRequirement.update({
      where: { id: lead.id },
      data: { status: "TUTORS_SHORTLISTED" },
    });
  }

  await prisma.communicationLog.create({
    data: {
      entityType: "LEAD",
      entityId: lead.id,
      channel: "SYSTEM",
      direction: "INTERNAL",
      summary: `Tutor ${tutor.fullName} (${tutor.referenceCode}) marked as ${nextMatchStatus} (Score ${evaluation.score}/100).`,
      loggedById: auth.session.userId,
    },
  });

  await recordAuditLog({
    actorId: auth.session.userId,
    action: "MATCH_UPDATED",
    entityType: "LEAD",
    entityId: lead.id,
    metadata: { tutorId: tutor.id, status: nextMatchStatus, score: evaluation.score },
    ipAddress: getClientIp(request.headers),
  });

  return NextResponse.json({ ok: true, match });
}
