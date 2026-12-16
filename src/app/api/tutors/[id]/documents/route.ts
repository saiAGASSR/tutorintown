import { NextResponse } from "next/server";
import type { DocumentType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  ALLOWED_DOC_MIMES,
  MAX_DOCUMENT_BYTES,
  savePrivateDocument,
} from "@/lib/adapters/storage";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const VALID_DOC_TYPES = new Set<DocumentType>([
  "PROFILE_PHOTO",
  "GOVT_ID",
  "QUALIFICATION_CERT",
  "EXPERIENCE_PROOF",
]);

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const ip = getClientIp(request.headers);
  const rl = await checkRateLimit(`tutor:doc:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many uploads. Please wait a few minutes." },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data upload" },
      { status: 400 }
    );
  }

  const resumeToken =
    request.headers.get("x-resume-token") ||
    String(formData.get("resumeToken") || "");
  if (!resumeToken) {
    return NextResponse.json(
      { error: "Upload authorization token is required" },
      { status: 401 }
    );
  }

  const tutor = await prisma.tutorProfile.findUnique({
    where: { id },
    include: { documents: true },
  });

  if (!tutor || tutor.resumeToken !== resumeToken) {
    return NextResponse.json(
      { error: "Invalid tutor upload session" },
      { status: 403 }
    );
  }

  const rawDocType = String(formData.get("docType") || "") as DocumentType;
  if (!VALID_DOC_TYPES.has(rawDocType)) {
    return NextResponse.json(
      { error: "Invalid document category" },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "No file provided" },
      { status: 400 }
    );
  }

  if (!ALLOWED_DOC_MIMES.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported format. Upload PDF, JPG, PNG, or WEBP." },
      { status: 400 }
    );
  }

  if (file.size > MAX_DOCUMENT_BYTES) {
    return NextResponse.json(
      { error: "File exceeds 5 MB size limit." },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  let storageKey: string;
  try {
    storageKey = await savePrivateDocument(tutor.id, rawDocType, buffer, file.type);
  } catch {
    return NextResponse.json(
      { error: "Unable to store your document privately. Please retry or contact support." },
      { status: 503 }
    );
  }

  const doc = await prisma.verificationDocument.create({
    data: {
      tutorId: tutor.id,
      docType: rawDocType,
      storageKey,
      originalName: file.name.slice(0, 120),
      mimeType: file.type,
      sizeBytes: buffer.byteLength,
      reviewStatus: "PENDING",
    },
  });

  // Once GOVT_ID and QUALIFICATION_CERT are both uploaded, promote status to APPLIED
  const uploadedTypes = new Set([
    ...tutor.documents.map((d) => d.docType),
    rawDocType,
  ]);
  if (
    tutor.status === "VERIFICATION_PENDING" &&
    uploadedTypes.has("GOVT_ID") &&
    uploadedTypes.has("QUALIFICATION_CERT")
  ) {
    await prisma.tutorProfile.update({
      where: { id: tutor.id },
      data: { status: "APPLIED" },
    });
  }

  return NextResponse.json(
    {
      ok: true,
      document: {
        id: doc.id,
        docType: doc.docType,
        originalName: doc.originalName,
        sizeBytes: doc.sizeBytes,
        reviewStatus: doc.reviewStatus,
      },
    },
    { status: 201 }
  );
}
