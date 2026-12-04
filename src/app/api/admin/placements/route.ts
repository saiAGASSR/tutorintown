import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { placementCreateSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const auth = await requireAdminApi(["SUPER_ADMIN", "LEAD_COUNSELOR"]);
  if (!auth.ok) return auth.response;

  const placements = await prisma.placement.findMany({
    include: {
      requirement: {
        select: {
          id: true,
          referenceCode: true,
          classGrade: true,
          board: true,
          locality: true,
          subjects: true,
          parent: { select: { name: true, mobile: true } },
        },
      },
      tutor: {
        select: { id: true, referenceCode: true, fullName: true, mobile: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ placements });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(["SUPER_ADMIN", "LEAD_COUNSELOR"]);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = placementCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid placement details" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const placement = await prisma.placement.create({
    data: {
      requirementId: d.requirementId,
      tutorId: d.tutorId,
      agreedMonthlyFee: d.agreedMonthlyFee,
      commissionType: d.commissionType,
      commissionAmount: d.commissionAmount,
      startDate: d.startDate ? new Date(d.startDate) : new Date(),
      status: "ACTIVE",
      satisfactionNotes: d.satisfactionNotes || null,
    },
  });

  await prisma.tuitionRequirement.update({
    where: { id: d.requirementId },
    data: { status: "CLASSES_STARTED" },
  });

  await prisma.match.updateMany({
    where: { requirementId: d.requirementId, tutorId: d.tutorId },
    data: { status: "SELECTED" },
  });

  await prisma.communicationLog.create({
    data: {
      entityType: "LEAD",
      entityId: d.requirementId,
      channel: "SYSTEM",
      direction: "INTERNAL",
      summary: `Placement confirmed! Monthly fee INR ${d.agreedMonthlyFee}, Commission INR ${d.commissionAmount} (${d.commissionType}).`,
      loggedById: auth.session.userId,
    },
  });

  await recordAuditLog({
    actorId: auth.session.userId,
    action: "PLACEMENT_CREATED",
    entityType: "PLACEMENT",
    entityId: placement.id,
    metadata: d,
    ipAddress: getClientIp(request.headers),
  });

  return NextResponse.json({ ok: true, placement }, { status: 201 });
}
