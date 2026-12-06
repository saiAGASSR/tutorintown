import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { subscribeSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = await checkRateLimit(`subscribe:${ip}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Try again shortly." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid subscription details" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.honeypot) {
    return NextResponse.json({ ok: true });
  }

  const email = d.email ? d.email.toLowerCase() : null;
  const mobile = d.mobile || null;

  const existing = await prisma.subscriber.findFirst({
    where: {
      OR: [
        ...(email ? [{ email }] : []),
        ...(mobile ? [{ mobile }] : []),
      ],
    },
  });

  if (existing) {
    await prisma.subscriber.update({
      where: { id: existing.id },
      data: {
        ...(email ? { email } : {}),
        ...(mobile ? { mobile } : {}),
        role: d.role,
        locality: d.locality || existing.locality,
        status: "ACTIVE",
      },
    });
    return NextResponse.json({
      ok: true,
      alreadySubscribed: true,
      message: "You're already subscribed! Preferences updated.",
    });
  }

  await prisma.subscriber.create({
    data: {
      email,
      mobile,
      role: d.role,
      locality: d.locality || null,
      sourcePage: d.sourcePage || "/",
      utmSource: d.utmSource || null,
      status: "ACTIVE",
    },
  });

  return NextResponse.json(
    {
      ok: true,
      message: "Subscribed! You'll receive Hyderabad tutor updates & fee guides.",
    },
    { status: 201 }
  );
}
