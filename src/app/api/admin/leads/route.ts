import { NextResponse } from "next/server";
import type { LeadStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireAdminApi([
    "SUPER_ADMIN",
    "LEAD_COUNSELOR",
    "VERIFICATION_OFFICER",
  ]);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const locality = searchParams.get("locality");
  const board = searchParams.get("board");
  const subject = searchParams.get("subject");
  const overdue = searchParams.get("overdue");
  const q = searchParams.get("q")?.trim();

  const where: Prisma.TuitionRequirementWhereInput = {};
  if (status && status !== "ALL") {
    where.status = status as LeadStatus;
  }
  if (locality && locality !== "ALL") {
    where.locality = { contains: locality, mode: "insensitive" };
  }
  if (board && board !== "ALL") {
    where.board = board;
  }
  if (subject && subject !== "ALL") {
    where.subjects = { has: subject };
  }
  if (overdue === "true") {
    where.slaDueAt = { lt: new Date() };
    where.status = { in: ["NEW", "CONTACTED"] };
  }
  if (q) {
    where.OR = [
      { referenceCode: { contains: q, mode: "insensitive" } },
      { locality: { contains: q, mode: "insensitive" } },
      { classGrade: { contains: q, mode: "insensitive" } },
      { parent: { name: { contains: q, mode: "insensitive" } } },
      { parent: { mobile: { contains: q } } },
    ];
  }

  const leads = await prisma.tuitionRequirement.findMany({
    where,
    include: {
      parent: true,
      assignedStaff: { select: { id: true, name: true, role: true } },
      _count: { select: { matches: true, placements: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ leads });
}
