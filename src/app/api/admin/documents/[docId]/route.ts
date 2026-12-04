import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { readPrivateDocument } from "@/lib/adapters/storage";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET(
  request: Request,
  context: { params: Promise<{ docId: string }> }
) {
  const auth = await requireAdminApi([
    "SUPER_ADMIN",
    "VERIFICATION_OFFICER",
    "LEAD_COUNSELOR",
  ]);
  if (!auth.ok) return auth.response;

  const { docId } = await context.params;
  const doc = await prisma.verificationDocument.findUnique({
    where: { id: docId },
  });

  if (!doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  try {
    const fileBuffer = await readPrivateDocument(doc.storageKey);
    await recordAuditLog({
      actorId: auth.session.userId,
      action: "DOCUMENT_VIEWED",
      entityType: "VERIFICATION_DOCUMENT",
      entityId: doc.id,
      metadata: { tutorId: doc.tutorId, docType: doc.docType },
      ipAddress: getClientIp(request.headers),
    });

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Disposition": `inline; filename="${doc.originalName.replace(/"/g, "")}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Stored document file could not be read" },
      { status: 404 }
    );
  }
}

const docReviewSchema = z.object({
  reviewStatus: z.enum(["PENDING", "VERIFIED", "REJECTED"]),
  reviewNote: z.string().trim().max(400).optional().nullable(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ docId: string }> }
) {
  const auth = await requireAdminApi(["SUPER_ADMIN", "VERIFICATION_OFFICER"]);
  if (!auth.ok) return auth.response;

  const { docId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = docReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review status" }, { status: 400 });
  }

  const updated = await prisma.verificationDocument.update({
    where: { id: docId },
    data: {
      reviewStatus: parsed.data.reviewStatus,
      reviewNote: parsed.data.reviewNote ?? null,
      reviewedById: auth.session.userId,
      reviewedAt: new Date(),
    },
  });

  await recordAuditLog({
    actorId: auth.session.userId,
    action: "DOCUMENT_REVIEWED",
    entityType: "VERIFICATION_DOCUMENT",
    entityId: updated.id,
    metadata: parsed.data,
    ipAddress: getClientIp(request.headers),
  });

  return NextResponse.json({ ok: true, document: updated });
}
