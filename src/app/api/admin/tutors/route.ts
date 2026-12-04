import { NextResponse } from "next/server";
import type { Prisma, TutorStatus } from "@prisma/client";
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
  const subject = searchParams.get("subject");
  const q = searchParams.get("q")?.trim();

  const where: Prisma.TutorProfileWhereInput = {};
  if (status && status !== "ALL") {
    where.status = status as TutorStatus;
  }
  if (locality && locality !== "ALL") {
    where.OR = [
      { locality: { contains: locality, mode: "insensitive" } },
      { reachableLocalities: { has: locality } },
    ];
  }
  if (subject && subject !== "ALL") {
    where.subjects = { has: subject };
  }
  if (q) {
    where.AND = [
      {
        OR: [
          { referenceCode: { contains: q, mode: "insensitive" } },
          { fullName: { contains: q, mode: "insensitive" } },
          { mobile: { contains: q } },
          { locality: { contains: q, mode: "insensitive" } },
        ],
      },
    ];
  }

  const tutors = await prisma.tutorProfile.findMany({
    where,
    include: {
      documents: {
        select: { id: true, docType: true, reviewStatus: true, originalName: true },
      },
      _count: { select: { matches: true, placements: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ tutors });
}
