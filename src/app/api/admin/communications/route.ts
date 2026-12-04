import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { communicationCreateSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const auth = await requireAdminApi([
    "SUPER_ADMIN",
    "LEAD_COUNSELOR",
    "VERIFICATION_OFFICER",
  ]);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = communicationCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid communication entry" },
      { status: 400 }
    );
  }

  const log = await prisma.communicationLog.create({
    data: {
      entityType: parsed.data.entityType,
      entityId: parsed.data.entityId,
      channel: parsed.data.channel,
      direction: parsed.data.direction,
      summary: parsed.data.summary,
      loggedById: auth.session.userId,
    },
    include: {
      loggedBy: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({ ok: true, log }, { status: 201 });
}
