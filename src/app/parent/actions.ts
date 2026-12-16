"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parentId, endParentSession, sharedMatch } from "@/lib/parent";

export async function logout() {
  await endParentSession();
  redirect("/parent");
}

export async function confirmVisit(data: FormData) {
  const owner = await parentId();
  if (!owner) redirect("/parent");
  const version = new Date(String(data.get("version")));
  if (isNaN(version.getTime())) redirect("/parent?changed=1");
  const result = await prisma.match.updateMany({
    where: {
      ...sharedMatch, id: String(data.get("match")), requirement: { parentId: owner },
      updatedAt: version, confirmedAt: null, demoAt: { gt: new Date() }, parentQuote: { not: null },
    },
    data: { confirmedAt: new Date() },
  });
  redirect(result.count ? "/parent" : "/parent?changed=1");
}

export async function requestReplacement(data: FormData) {
  const owner = await parentId();
  if (!owner) redirect("/parent");
  const reason = String(data.get("reason") || "").trim();
  if (!reason || reason.length > 400) redirect("/parent?reason=1");
  const id = String(data.get("placement"));
  const result = await prisma.placement.updateMany({
    where: { id, requirement: { parentId: owner }, status: "ACTIVE" },
    data: { status: "REPLACEMENT_REQUESTED", replacementReason: reason },
  });
  redirect(result.count ? "/parent" : "/parent?changed=1");
}
