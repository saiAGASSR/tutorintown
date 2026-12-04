import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { tutorUpdateSchema } from "@/lib/validation";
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
  const tutor = await prisma.tutorProfile.findUnique({
    where: { id },
    include: {
      documents: {
        orderBy: { createdAt: "desc" },
      },
      placements: {
        include: {
          requirement: {
            select: { referenceCode: true, classGrade: true, board: true, locality: true },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!tutor) {
    return NextResponse.json({ error: "Tutor not found" }, { status: 404 });
  }

  const communications = await prisma.communicationLog.findMany({
    where: { entityType: "TUTOR", entityId: tutor.id },
    include: { loggedBy: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ tutor, communications });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi([
    "SUPER_ADMIN",
    "VERIFICATION_OFFICER",
    "LEAD_COUNSELOR",
  ]);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = tutorUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid tutor update" },
      { status: 400 }
    );
  }

  const updated = await prisma.tutorProfile.update({
    where: { id },
    data: {
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.verificationNotes !== undefined
        ? { verificationNotes: parsed.data.verificationNotes }
        : {}),
      ...(parsed.data.rating !== undefined ? { rating: parsed.data.rating } : {}),
    },
  });

  await recordAuditLog({
    actorId: auth.session.userId,
    action: "TUTOR_UPDATED",
    entityType: "TUTOR",
    entityId: updated.id,
    metadata: parsed.data,
    ipAddress: getClientIp(request.headers),
  });

  return NextResponse.json({ ok: true, tutor: updated });
}
