import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { analyticsTrackBatchSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = await checkRateLimit(`analytics:track:${ip}`, 180, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  let body: unknown;
  try {
    const rawText = await request.text();
    if (!rawText || rawText.length > 32_768) {
      return NextResponse.json({ error: "Invalid payload size" }, { status: 400 });
    }
    const parsedJson = JSON.parse(rawText);
    body = Array.isArray(parsedJson?.events)
      ? parsedJson
      : { events: [parsedJson] };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = analyticsTrackBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid telemetry event" }, { status: 400 });
  }

  // Exclude internal admin routes from public visitor telemetry
  const publicEvents = parsed.data.events.filter(
    (ev) => !ev.pagePath.startsWith("/admin")
  );

  if (publicEvents.length === 0) {
    return NextResponse.json({ ok: true, recorded: 0 });
  }

  await prisma.analyticsEvent.createMany({
    data: publicEvents.map((ev) => ({
      visitorId: ev.visitorId,
      sessionId: ev.sessionId,
      eventType: ev.eventType,
      pagePath: ev.pagePath,
      pageTitle: ev.pageTitle ?? null,
      elementId: ev.elementId ?? null,
      elementText: ev.elementText ?? null,
      durationMs: ev.durationMs ?? null,
      scrollPct: ev.scrollPct ?? null,
      deviceType: ev.deviceType ?? null,
      referrer: ev.referrer ?? null,
      utmSource: ev.utmSource ?? null,
      utmMedium: ev.utmMedium ?? null,
      utmCampaign: ev.utmCampaign ?? null,
      metadata: (ev.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
    })),
  });

  return NextResponse.json({ ok: true, recorded: publicEvents.length });
}
