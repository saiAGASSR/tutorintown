import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  getCompleteAdminAnalytics,
  type AnalyticsRange,
} from "@/lib/analytics-aggregate";

function parseRange(raw: string | null): AnalyticsRange {
  if (raw === "today" || raw === "7d" || raw === "30d" || raw === "all") {
    return raw;
  }
  return "7d";
}

function escapeCsv(val: unknown): string {
  const s = String(val ?? "");
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(request: Request) {
  const auth = await requireAdminApi([
    "SUPER_ADMIN",
    "LEAD_COUNSELOR",
    "CONTENT_EDITOR",
  ]);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const range = parseRange(searchParams.get("range"));
  const format = searchParams.get("export");

  const data = await getCompleteAdminAnalytics(range);

  if (format === "csv") {
    const lines: string[] = [
      "Section,Metric/Path,Count/Views,UniqueVisitors,AvgDurationMs,AvgScrollPct",
      `Overview,Page Views,${data.overview.pageViews},${data.overview.uniqueVisitors},${data.overview.avgDurationMs},${data.overview.avgScrollPct}`,
      `Overview,Parent Leads,${data.crmSummary.leadsInRange},,,`,
      `Overview,Tutor Signups,${data.crmSummary.tutorsInRange},,,`,
      `Overview,Subscribers,${data.subscriptions.subscribersCount},,,`,
      `Overview,Marketing Opt-Ins,${data.subscriptions.marketingOptIns},,,`,
      `Overview,Contact Enquiries,${data.crmSummary.contactEnquiriesInRange},,,`,
      `Overview,WhatsApp Clicks,${data.overview.whatsappClicks},,,`,
      `Overview,Call Clicks,${data.overview.callClicks},,,`,
      ...data.topPages.map(
        (p) =>
          `TopPage,${escapeCsv(p.pagePath)},${p.views},${p.uniqueVisitors},${p.avgDurationMs},${p.avgScrollPct}`
      ),
      ...data.subscriptions.recentSubscribers.map(
        (s) =>
          `Subscriber,${escapeCsv(s.email || s.mobile || "-")},${escapeCsv(
            s.role
          )},${escapeCsv(s.locality || "-")},${escapeCsv(s.sourcePage || "/")},${escapeCsv(
            s.createdAt.toISOString()
          )}`
      ),
    ];

    return new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="tutorintown-analytics-${range}.csv"`,
      },
    });
  }

  return NextResponse.json(data);
}
