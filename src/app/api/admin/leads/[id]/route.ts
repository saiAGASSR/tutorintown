import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { leadUpdateSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi([
    "SUPER_ADMIN",
    "LEAD_COUNSELOR",
    "VERIFICATION_OFFICER",
  ]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const lead = await prisma.tuitionRequirement.findUnique({
    where: { id },
    include: {
      parent: true,
      assignedStaff: { select: { id: true, name: true, email: true, role: true } },
      matches: {
        include: {
          tutor: {
            select: {
              id: true,
              referenceCode: true,
              fullName: true,
              mobile: true,
              whatsapp: true,
              locality: true,
              subjects: true,
              boards: true,
              totalExpYears: true,
              expectedFeeMin: true,
              expectedFeeMax: true,
              feeUnit: true,
              status: true,
              rating: true,
            },
          },
        },
        orderBy: { score: "desc" },
      },
      placements: {
        include: {
          tutor: { select: { id: true, referenceCode: true, fullName: true, mobile: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const communications = await prisma.communicationLog.findMany({
    where: { entityType: "LEAD", entityId: lead.id },
    include: { loggedBy: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ lead, communications });
}

export async function PATCH(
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

  const parsed = leadUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update input" },
      { status: 400 }
    );
  }

  if (parsed.data.status === "LOST" && !parsed.data.lostReason?.trim()) {
    return NextResponse.json(
      { error: "Please provide a lost reason before marking lead as LOST" },
      { status: 400 }
    );
  }

  const updated = await prisma.tuitionRequirement.update({
    where: { id },
    data: {
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.lostReason !== undefined
        ? { lostReason: parsed.data.lostReason }
        : {}),
      ...(parsed.data.assignedStaffId !== undefined
        ? { assignedStaffId: parsed.data.assignedStaffId || null }
        : {}),
      ...(parsed.data.nextFollowUpAt !== undefined
        ? {
            nextFollowUpAt: parsed.data.nextFollowUpAt
              ? new Date(parsed.data.nextFollowUpAt)
              : null,
          }
        : {}),
      ...(parsed.data.additionalNotes !== undefined
        ? { additionalNotes: parsed.data.additionalNotes }
        : {}),
    },
  });

  await recordAuditLog({
    actorId: auth.session.userId,
    action: "LEAD_UPDATED",
    entityType: "LEAD",
    entityId: updated.id,
    metadata: parsed.data,
    ipAddress: getClientIp(request.headers),
  });

  return NextResponse.json({ ok: true, lead: updated });
}
