import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const [
    newLeadsToday,
    totalLeads,
    overdueSlaLeads,
    activeRequirements,
    shortlistedLeads,
    placementsTotal,
    activePlacements,
    lostLeads,
    totalTutors,
    pendingTutorVerification,
    approvedTutors,
    staffUsers,
  ] = await Promise.all([
    prisma.tuitionRequirement.count({
      where: { createdAt: { gte: startOfToday } },
    }),
    prisma.tuitionRequirement.count(),
    prisma.tuitionRequirement.count({
      where: {
        slaDueAt: { lt: now },
        status: { in: ["NEW", "CONTACTED"] },
      },
    }),
    prisma.tuitionRequirement.count({
      where: { status: { notIn: ["COMPLETED", "LOST"] } },
    }),
    prisma.tuitionRequirement.count({
      where: { status: { in: ["TUTORS_SHORTLISTED", "PARENT_REVIEWING"] } },
    }),
    prisma.placement.count(),
    prisma.placement.count({ where: { status: "ACTIVE" } }),
    prisma.tuitionRequirement.count({ where: { status: "LOST" } }),
    prisma.tutorProfile.count(),
    prisma.tutorProfile.count({
      where: { status: { in: ["APPLIED", "UNDER_REVIEW", "VERIFICATION_PENDING"] } },
    }),
    prisma.tutorProfile.count({
      where: { status: { in: ["APPROVED", "ACTIVE"] } },
    }),
    prisma.user.findMany({
      where: { isActive: true },
      select: { id: true, name: true, email: true, role: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return NextResponse.json({
    kpis: {
      newLeadsToday,
      totalLeads,
      overdueSlaLeads,
      activeRequirements,
      shortlistedLeads,
      placementsTotal,
      activePlacements,
      lostLeads,
      totalTutors,
      pendingTutorVerification,
      approvedTutors,
    },
    staffUsers,
  });
}
