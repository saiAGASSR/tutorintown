import { randomBytes, createHash } from "node:crypto";
import { cookies } from "next/headers";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

const cookie = "tit_parent";
const ttl = 8 * 60 * 60;
const digest = (value: string) => createHash("sha256").update(value).digest("hex");

export async function endParentSession() {
  const jar = await cookies();
  const token = jar.get(cookie)?.value;
  if (token) await prisma.parentSession.deleteMany({ where: { tokenHash: digest(token) } });
  jar.delete(cookie);
}

export async function startParentSession(mobile: string) {
  await endParentSession();
  const parent = await prisma.parentProfile.findUnique({ where: { mobile }, select: { id: true } });
  if (!parent) return;
  const token = randomBytes(32).toString("hex");
  await prisma.parentSession.deleteMany({ where: { expiresAt: { lte: new Date() } } });
  await prisma.parentSession.create({ data: {
    tokenHash: digest(token), parentId: parent.id, expiresAt: new Date(Date.now() + ttl * 1000),
  } });
  (await cookies()).set(cookie, token, {
    maxAge: ttl, sameSite: "lax", path: "/", httpOnly: true, secure: process.env.NODE_ENV === "production",
  });
}

export async function parentId() {
  const token = (await cookies()).get(cookie)?.value;
  if (!token) return null;
  const session = await prisma.parentSession.findFirst({
    where: { tokenHash: digest(token), expiresAt: { gt: new Date() } }, select: { parentId: true },
  });
  return session?.parentId ?? null;
}

export const verifiedTutor: Prisma.TutorProfileWhereInput = {
  status: { in: ["ACTIVE", "APPROVED"] }, otpVerifiedAt: { not: null }, consentAccepted: true,
  AND: [
    { documents: { some: { docType: "GOVT_ID", reviewStatus: "VERIFIED" } } },
    { documents: { some: { docType: "QUALIFICATION_CERT", reviewStatus: "VERIFIED" } } },
    { documents: { none: { docType: { in: ["GOVT_ID", "QUALIFICATION_CERT"] }, reviewStatus: { not: "VERIFIED" } } } },
  ],
};

export const sharedMatch: Prisma.MatchWhereInput = {
  status: { in: ["SHARED_WITH_PARENT", "SELECTED"] }, tutor: verifiedTutor,
};

export const verifiedPhoto: Prisma.VerificationDocumentWhereInput = {
  docType: "PROFILE_PHOTO", reviewStatus: "VERIFIED", mimeType: { in: ["image/jpeg","image/png","image/webp"] },
};
