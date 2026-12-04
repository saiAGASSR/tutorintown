import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { evaluateTutorMatch } from "@/lib/matching";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(["SUPER_ADMIN", "LEAD_COUNSELOR"]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const localityFilter = searchParams.get("locality")?.trim().toLowerCase();
  const subjectFilter = searchParams.get("subject")?.trim().toLowerCase();
  const boardFilter = searchParams.get("board")?.trim().toLowerCase();
  const modeFilter = searchParams.get("mode")?.trim();
  const includePending = searchParams.get("includePending") === "true";

  const lead = await prisma.tuitionRequirement.findUnique({
    where: { id },
    include: {
      matches: { select: { tutorId: true, status: true } },
    },
  });

  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const tutors = await prisma.tutorProfile.findMany({
    where: {
      status: includePending
        ? { in: ["APPROVED", "ACTIVE", "APPLIED", "UNDER_REVIEW"] }
        : { in: ["APPROVED", "ACTIVE"] },
    },
    include: {
      _count: { select: { placements: true } },
    },
  });

  const shortlistedMap = new Map(
    lead.matches.map((m) => [m.tutorId, m.status])
  );

  const suggestions = tutors
    .filter((t) => {
      if (
        localityFilter &&
        localityFilter !== "all" &&
        !t.locality.toLowerCase().includes(localityFilter) &&
        !t.reachableLocalities.some((r) => r.toLowerCase().includes(localityFilter))
      ) {
        return false;
      }
      if (
        subjectFilter &&
        subjectFilter !== "all" &&
        !t.subjects.some((s) => s.toLowerCase() === subjectFilter)
      ) {
        return false;
      }
      if (
        boardFilter &&
        boardFilter !== "all" &&
        !t.boards.some((b) => b.toLowerCase() === boardFilter)
      ) {
        return false;
      }
      if (
        modeFilter &&
        modeFilter !== "ALL" &&
        !t.teachingModes.includes(modeFilter as never)
      ) {
        return false;
      }
      return true;
    })
    .map((tutor) => {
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
          placementCount: tutor._count.placements,
        }
      );

      return {
        ...evaluation,
        shortlistStatus: shortlistedMap.get(tutor.id) ?? null,
        tutor: {
          id: tutor.id,
          referenceCode: tutor.referenceCode,
          fullName: tutor.fullName,
          mobile: tutor.mobile,
          whatsapp: tutor.whatsapp,
          gender: tutor.gender,
          locality: tutor.locality,
          reachableLocalities: tutor.reachableLocalities,
          maxTravelKm: tutor.maxTravelKm,
          teachingModes: tutor.teachingModes,
          subjects: tutor.subjects,
          grades: tutor.grades,
          boards: tutor.boards,
          totalExpYears: tutor.totalExpYears,
          expectedFeeMin: tutor.expectedFeeMin,
          expectedFeeMax: tutor.expectedFeeMax,
          internalMinFee: tutor.internalMinFee,
          feeUnit: tutor.feeUnit,
          rating: tutor.rating,
          status: tutor.status,
          placementsCount: tutor._count.placements,
        },
      };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.tutor.rating !== a.tutor.rating) return b.tutor.rating - a.tutor.rating;
      return b.tutor.totalExpYears - a.tutor.totalExpYears;
    });

  return NextResponse.json({ suggestions });
}
