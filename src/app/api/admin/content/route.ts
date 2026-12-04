import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdminApi(["SUPER_ADMIN", "CONTENT_EDITOR", "LEAD_COUNSELOR"]);
  if (!auth.ok) return auth.response;

  const [reviews, faqs, areas] = await Promise.all([
    prisma.review.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.serviceArea.findMany({ orderBy: { locality: "asc" } }),
  ]);

  return NextResponse.json({ reviews, faqs, areas });
}

const contentPatchSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("REVIEW_STATUS"),
    id: z.string(),
    status: z.enum(["PENDING", "APPROVED", "HIDDEN"]),
  }),
  z.object({
    type: z.literal("REVIEW_CREATE"),
    authorName: z.string().min(2),
    authorRole: z.string().min(2),
    locality: z.string().min(2),
    rating: z.coerce.number().int().min(1).max(5),
    quote: z.string().min(10),
  }),
  z.object({
    type: z.literal("AREA_TOGGLE"),
    id: z.string(),
    isActive: z.boolean(),
  }),
  z.object({
    type: z.literal("FAQ_CREATE"),
    category: z.enum(["GENERAL", "PARENT", "TUTOR"]),
    question: z.string().min(5),
    answer: z.string().min(10),
  }),
]);

export async function PATCH(request: Request) {
  const auth = await requireAdminApi(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = contentPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid content update" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.type === "REVIEW_STATUS") {
    const review = await prisma.review.update({
      where: { id: d.id },
      data: { status: d.status },
    });
    return NextResponse.json({ ok: true, review });
  }
  if (d.type === "REVIEW_CREATE") {
    const review = await prisma.review.create({
      data: {
        authorName: d.authorName,
        authorRole: d.authorRole,
        locality: d.locality,
        rating: d.rating,
        quote: d.quote,
        status: "APPROVED",
      },
    });
    return NextResponse.json({ ok: true, review });
  }
  if (d.type === "AREA_TOGGLE") {
    const area = await prisma.serviceArea.update({
      where: { id: d.id },
      data: { isActive: d.isActive },
    });
    return NextResponse.json({ ok: true, area });
  }
  const faq = await prisma.faqItem.create({
    data: {
      category: d.category,
      question: d.question,
      answer: d.answer,
      isPublished: true,
    },
  });
  return NextResponse.json({ ok: true, faq });
}
