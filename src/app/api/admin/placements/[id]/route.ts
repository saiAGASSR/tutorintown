import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { placementUpdateSchema } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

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

  const parsed = placementUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update" },
      { status: 400 }
    );
  }

  const placement = await prisma.placement.update({
    where: { id },
    data: {
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.replacementReason !== undefined
        ? { replacementReason: parsed.data.replacementReason }
        : {}),
      ...(parsed.data.satisfactionNotes !== undefined
        ? { satisfactionNotes: parsed.data.satisfactionNotes }
        : {}),
    },
  });

  if (parsed.data.status === "REPLACEMENT_REQUESTED") {
    await prisma.tuitionRequirement.update({
      where: { id: placement.requirementId },
      data: { status: "VERIFIED" },
    });
    await prisma.communicationLog.create({
      data: {
        entityType: "LEAD",
        entityId: placement.requirementId,
        channel: "SYSTEM",
        direction: "INTERNAL",
        summary: `Replacement requested (${parsed.data.replacementReason || "no reason specified"}). Lead reopened for rematching.`,
        loggedById: auth.session.userId,
      },
    });
  } else if (parsed.data.status === "COMPLETED") {
    await prisma.tuitionRequirement.update({
      where: { id: placement.requirementId },
      data: { status: "COMPLETED" },
    });
  }

  await recordAuditLog({
    actorId: auth.session.userId,
    action: "PLACEMENT_UPDATED",
    entityType: "PLACEMENT",
    entityId: placement.id,
    metadata: parsed.data,
    ipAddress: getClientIp(request.headers),
  });

  return NextResponse.json({ ok: true, placement });
}
