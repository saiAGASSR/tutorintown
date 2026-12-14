"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  BellRing,
  Clock,
  Download,
  Eye,
  MessageCircle,
  MousePointerClick,
  Phone,
  RefreshCw,
  ScrollText,
  Smartphone,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";

type RangeOption = "today" | "7d" | "30d" | "all";

interface AnalyticsData {
  range: RangeOption;
  overview: {
    pageViews: number;
    uniqueVisitors: number;
    uniqueSessions: number;
    returningVisitors: number;
    avgDurationMs: number;
    avgScrollPct: number;
    totalCtaClicks: number;
    whatsappClicks: number;
    callClicks: number;
    totalFormSubmissions: number;
    visitToSubmissionRatePct: number;
    totalConversionsAllForms: number;
  };
  parentFunnel: {
    pageVisits: number;
    formStarts: number;
    step2Count: number;
    step3Count: number;
    otpSent: number;
    otpVerified: number;
    submitted: number;
    abandoned: number;
  };
  tutorFunnel: {
    pageVisits: number;
    formStarts: number;
    step2Count: number;
    step3Count: number;
    submitted: number;
    docUploaded: number;
    abandoned: number;
  };
  subscriptions: {
    subscribersCount: number;
    marketingOptIns: number;
    parentSubscribers: number;
    tutorSubscribers: number;
    recentSubscribers: {
      id: string;
      email: string | null;
      mobile: string | null;
      role: string;
      locality: string | null;
      sourcePage: string | null;
      status: string;
      createdAt: string;
    }[];
  };
  crmSummary: {
    leadsInRange: number;
    tutorsInRange: number;
    tutorsTotal: number;
    placementsInRange: number;
    contactEnquiriesInRange: number;
    leadStatuses: { name: string; count: number }[];
    lostReasons: { name: string; count: number }[];
    topLocalities: { name: string; count: number }[];
    topSubjects: { name: string; count: number }[];
    topBoards: { name: string; count: number }[];
  };
  topPages: {
    pagePath: string;
    views: number;
    uniqueVisitors: number;
    avgDurationMs: number;
    avgScrollPct: number;
  }[];
  topCtas: { elementText: string; eventType: string; count: number }[];
  topFaqs: { question: string; count: number }[];
  devices: { deviceType: string; count: number }[];
  trafficSources: { source: string; sessions: number; conversions: number }[];
  dailyTrend: { date: string; pageViews: number; conversions: number }[];
  recentActivity: {
    id: string;
    eventType: string;
    pagePath: string;
    elementText: string | null;
    durationMs: number | null;
    scrollPct: number | null;
    deviceType: string | null;
    utmSource: string | null;
    createdAt: string;
  }[];
}

function fmtDuration(ms: number): string {
  if (!ms || ms <= 0) return "0s";
  const secs = Math.round(ms / 1000);
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
}

function pct(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.min(100, Math.round((part / whole) * 100));
}

export function AnalyticsDashboardClient() {
  const dashboard = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState<RangeOption>("7d");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadAnalytics(selectedRange: RangeOption) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/analytics?range=${selectedRange}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to load analytics");
      } else {
        setData(json);
      }
    } catch {
      setError("Network error loading analytics");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics(range);
  }, [range]);

  // A bar should finish at its measured value even if scrolling stops.
  useEffect(() => {
    if (!data || !dashboard.current || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        target.classList.add("chart-visible");
      }
    });
    for (const bar of dashboard.current.querySelectorAll(".chart-width, .chart-height")) {
      observer.observe(bar);
    }
    return () => observer.disconnect();
  }, [data]);

  const ranges: { key: RangeOption; label: string }[] = [
    { key: "today", label: "Today" },
    { key: "7d", label: "Last 7 Days" },
    { key: "30d", label: "Last 30 Days" },
    { key: "all", label: "All Time" },
  ];

  const maxDailyViews = data
    ? Math.max(1, ...data.dailyTrend.map((d) => d.pageViews))
    : 1;

  return (
    <div ref={dashboard} className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#171B36] flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#FF6B1A]" />
            Complete Website &amp; Conversion Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Live visitor engagement, scroll depth, form drop-off funnels,
            subscriptions, and lead outcomes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
            {ranges.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setRange(r.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  range === r.key
                    ? "bg-[#3B43DC] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => loadAnalytics(range)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <a
            href={`/api/admin/analytics?range=${range}&export=csv`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] text-white px-4 py-2 text-xs font-bold shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </a>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-700">
          {error}
        </div>
      )}

      {loading && !data ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
          Loading complete analytics...
        </div>
      ) : data ? (
        <>
          {/* 1. Primary Engagement + Conversion KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card-interactive-sm rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Unique Visitors</span>
                <Users className="w-4 h-4 text-[#3B43DC]" />
              </div>
              <p className="text-3xl font-extrabold text-[#171B36] mt-2">
                {data.overview.uniqueVisitors}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {data.overview.uniqueSessions} sessions •{" "}
                {data.overview.returningVisitors} returning
              </p>
            </div>

            <div className="card-interactive-sm rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Total Page Views</span>
                <Eye className="w-4 h-4 text-[#FF6B1A]" />
              </div>
              <p className="text-3xl font-extrabold text-[#171B36] mt-2">
                {data.overview.pageViews}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Avg {data.overview.avgScrollPct}% scroll •{" "}
                {fmtDuration(data.overview.avgDurationMs)} avg time
              </p>
            </div>

            <div className="card-interactive-sm rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Forms &amp; Leads Filled</span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-3xl font-extrabold text-emerald-700 mt-2">
                {data.overview.totalConversionsAllForms}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {data.crmSummary.leadsInRange} Parent •{" "}
                {data.crmSummary.tutorsInRange} Tutor •{" "}
                {data.crmSummary.contactEnquiriesInRange} Contact
              </p>
            </div>

            <div className="card-interactive-sm rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Subscribers &amp; Opt-Ins</span>
                <BellRing className="w-4 h-4 text-[#FF6B1A]" />
              </div>
              <p className="text-3xl font-extrabold text-[#FF6B1A] mt-2">
                {data.subscriptions.subscribersCount}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                +{data.subscriptions.marketingOptIns} parent marketing opt-ins
              </p>
            </div>
          </div>

          {/* Secondary Clicks & Conversion Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-500">
                  WhatsApp Clicks
                </p>
                <p className="text-xl font-extrabold text-[#171B36]">
                  {data.overview.whatsappClicks}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#FF6B1A] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-500">
                  Phone Call Clicks
                </p>
                <p className="text-xl font-extrabold text-[#171B36]">
                  {data.overview.callClicks}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#3B43DC] flex items-center justify-center shrink-0">
                <MousePointerClick className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-500">
                  Total CTA Interactions
                </p>
                <p className="text-xl font-extrabold text-[#171B36]">
                  {data.overview.totalCtaClicks}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#171B36] flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-500">
                  Visit → Submission Rate
                </p>
                <p className="text-xl font-extrabold text-[#171B36]">
                  {data.overview.visitToSubmissionRatePct}%
                </p>
              </div>
            </div>
          </div>

          {/* 2. Daily Traffic vs Conversions Chart */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-extrabold text-[#171B36]">
                  Daily Engagement &amp; Form Submissions
                </h2>
                <p className="text-[11px] text-slate-500">
                  Page views (indigo) vs. completed form submissions (orange)
                </p>
              </div>
            </div>

            {data.dailyTrend.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No visitor events recorded in this period yet. Browse the public
                site to populate real-time charts.
              </p>
            ) : (
              <div className="flex items-end gap-2 h-44 pt-4 overflow-x-auto">
                {data.dailyTrend.map((d) => {
                  const viewH = Math.max(
                    6,
                    Math.round((d.pageViews / maxDailyViews) * 100)
                  );
                  const convH =
                    d.conversions > 0
                      ? Math.max(10, Math.round((d.conversions / maxDailyViews) * 100))
                      : 0;
                  return (
                    <div
                      key={d.date}
                      className="flex-1 min-w-[46px] flex flex-col items-center gap-1.5 h-full justify-end"
                    >
                      <span className="text-[10px] font-bold text-slate-500">
                        {d.pageViews}
                        {d.conversions > 0 ? ` / ${d.conversions}` : ""}
                      </span>
                      <div className="w-full max-w-[36px] flex items-end gap-1 h-28">
                        <div
                          title={`${d.date}: ${d.pageViews} page views`}
                          style={{ height: `${viewH}%` }}
                          className="chart-height flex-1 rounded-t-md bg-[#3B43DC]"
                        />
                        {convH > 0 && (
                          <div
                            title={`${d.date}: ${d.conversions} submissions`}
                            style={{ height: `${convH}%` }}
                            className="chart-height w-2.5 rounded-t-md bg-[#FF6B1A]"
                          />
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {d.date.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Parent & Tutor Form Drop-Off Funnels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Parent Funnel */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#171B36]">
                  Parent Requirement Form Funnel (/find-a-tutor)
                </h2>
                <span className="text-[11px] font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full">
                  {data.parentFunnel.abandoned} Abandoned
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                {[
                  { label: "Visited /find-a-tutor", val: data.parentFunnel.pageVisits },
                  { label: "Started Form (Step 1)", val: data.parentFunnel.formStarts },
                  { label: "Reached Step 2 (Location/Time)", val: data.parentFunnel.step2Count },
                  { label: "Reached Step 3 (Contact/OTP)", val: data.parentFunnel.step3Count },
                  { label: "OTP Requested", val: data.parentFunnel.otpSent },
                  { label: "OTP Verified", val: data.parentFunnel.otpVerified },
                  { label: "Submitted Requirement", val: data.parentFunnel.submitted },
                ].map((stage) => {
                  const base = Math.max(
                    1,
                    data.parentFunnel.pageVisits,
                    data.parentFunnel.formStarts
                  );
                  const p = pct(stage.val, base);
                  return (
                    <div key={stage.label}>
                      <div className="flex justify-between font-semibold text-slate-700 mb-1">
                        <span>{stage.label}</span>
                        <span>
                          {stage.val} ({p}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          style={{ width: `${p}%` }}
                          className="chart-width h-full rounded-full bg-[#3B43DC]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tutor Funnel */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#171B36]">
                  Tutor Registration Funnel (/become-a-tutor)
                </h2>
                <span className="text-[11px] font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full">
                  {data.tutorFunnel.abandoned} Abandoned
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                {[
                  { label: "Visited /become-a-tutor", val: data.tutorFunnel.pageVisits },
                  { label: "Started Registration", val: data.tutorFunnel.formStarts },
                  { label: "Reached Step 2 (Academics)", val: data.tutorFunnel.step2Count },
                  { label: "Reached Step 3 (Availability/Bio)", val: data.tutorFunnel.step3Count },
                  { label: "Profile Saved", val: data.tutorFunnel.submitted },
                  { label: "Verification Document Uploaded", val: data.tutorFunnel.docUploaded },
                ].map((stage) => {
                  const base = Math.max(
                    1,
                    data.tutorFunnel.pageVisits,
                    data.tutorFunnel.formStarts
                  );
                  const p = pct(stage.val, base);
                  return (
                    <div key={stage.label}>
                      <div className="flex justify-between font-semibold text-slate-700 mb-1">
                        <span>{stage.label}</span>
                        <span>
                          {stage.val} ({p}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          style={{ width: `${p}%` }}
                          className="chart-width h-full rounded-full bg-[#FF6B1A]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. Top Pages (Views, Time, Scroll Depth) + Subscribers */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm overflow-x-auto">
              <h2 className="text-sm font-extrabold text-[#171B36] mb-3 flex items-center gap-1.5">
                <ScrollText className="w-4 h-4 text-[#3B43DC]" />
                Page Engagement Breakdown
              </h2>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                    <th className="py-2 pr-3">Page</th>
                    <th className="py-2 px-2">Views</th>
                    <th className="py-2 px-2">Visitors</th>
                    <th className="py-2 px-2">Avg Time</th>
                    <th className="py-2 pl-2">Avg Scroll</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.topPages.map((p) => (
                    <tr key={p.pagePath}>
                      <td className="py-2.5 pr-3 font-mono font-semibold text-[#3B43DC]">
                        {p.pagePath}
                      </td>
                      <td className="py-2.5 px-2 font-bold">{p.views}</td>
                      <td className="py-2.5 px-2">{p.uniqueVisitors}</td>
                      <td className="py-2.5 px-2 text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {fmtDuration(p.avgDurationMs)}
                        </span>
                      </td>
                      <td className="py-2.5 pl-2">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${p.avgScrollPct}%` }}
                              className="chart-width h-full bg-emerald-500"
                            />
                          </div>
                          <span>{p.avgScrollPct}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {data.topPages.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        No page view metrics yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Subscribers & Opt-Ins */}
            <div className="xl:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#171B36]">
                  Client Subscriptions ({data.subscriptions.subscribersCount})
                </h2>
                <span className="text-[11px] font-bold text-slate-500">
                  Parent: {data.subscriptions.parentSubscribers} • Tutor:{" "}
                  {data.subscriptions.tutorSubscribers}
                </span>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto">
                {data.subscriptions.recentSubscribers.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-[#171B36]">
                        {sub.email || sub.mobile}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {sub.role} • from {sub.sourcePage || "/"}
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {new Date(sub.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
                {data.subscriptions.recentSubscribers.length === 0 && (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    No newsletter/alert subscribers yet.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 5. Hyderabad Demand, Sources, Devices, Top CTAs & FAQs */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {/* Localities & Subjects */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#171B36]">
                Top Requested Localities
              </h3>
              <div className="space-y-1.5 text-xs">
                {data.crmSummary.topLocalities.map((l) => (
                  <div key={l.name} className="flex justify-between">
                    <span className="text-slate-700 font-medium">{l.name}</span>
                    <span className="font-bold text-[#3B43DC]">{l.count}</span>
                  </div>
                ))}
                {data.crmSummary.topLocalities.length === 0 && (
                  <p className="text-slate-400">No leads in range.</p>
                )}
              </div>
              <h4 className="text-xs font-extrabold text-[#171B36] pt-2 border-t border-slate-100">
                Top Subjects
              </h4>
              <div className="space-y-1 text-xs">
                {data.crmSummary.topSubjects.slice(0, 5).map((s) => (
                  <div key={s.name} className="flex justify-between">
                    <span className="text-slate-700">{s.name}</span>
                    <span className="font-bold text-[#FF6B1A]">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Traffic Sources & Devices */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#171B36]">
                Traffic Sources &amp; UTMs
              </h3>
              <div className="space-y-1.5 text-xs">
                {data.trafficSources.map((src) => (
                  <div key={src.source} className="flex justify-between">
                    <span className="text-slate-700 truncate pr-2">
                      {src.source}
                    </span>
                    <span className="font-bold text-[#171B36] shrink-0">
                      {src.sessions} sess ({src.conversions} conv)
                    </span>
                  </div>
                ))}
                {data.trafficSources.length === 0 && (
                  <p className="text-slate-400">No traffic source data yet.</p>
                )}
              </div>

              <h4 className="text-xs font-extrabold text-[#171B36] pt-2 border-t border-slate-100 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-[#3B43DC]" />
                Device Breakdown
              </h4>
              <div className="flex flex-wrap gap-2">
                {data.devices.map((d) => (
                  <span
                    key={d.deviceType}
                    className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 capitalize"
                  >
                    {d.deviceType}: {d.count}
                  </span>
                ))}
              </div>
            </div>

            {/* Top CTAs */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#171B36]">
                Most Clicked CTAs &amp; Links
              </h3>
              <div className="space-y-2 text-xs">
                {data.topCtas.map((c, idx) => (
                  <div key={idx} className="flex justify-between gap-2">
                    <span className="text-slate-700 truncate">
                      {c.elementText}
                    </span>
                    <span className="font-bold text-[#FF6B1A] shrink-0">
                      {c.count}
                    </span>
                  </div>
                ))}
                {data.topCtas.length === 0 && (
                  <p className="text-slate-400">No CTA clicks tracked yet.</p>
                )}
              </div>
            </div>

            {/* Top FAQs & Lead Pipeline */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#171B36]">
                Most Opened FAQs
              </h3>
              <div className="space-y-2 text-xs">
                {data.topFaqs.slice(0, 4).map((f) => (
                  <div key={f.question} className="flex justify-between gap-2">
                    <span className="text-slate-700 line-clamp-1">
                      {f.question}
                    </span>
                    <span className="font-bold text-[#3B43DC] shrink-0">
                      {f.count}
                    </span>
                  </div>
                ))}
                {data.topFaqs.length === 0 && (
                  <p className="text-slate-400">No FAQ clicks yet.</p>
                )}
              </div>

              <h4 className="text-xs font-extrabold text-[#171B36] pt-2 border-t border-slate-100">
                Lead Status Outcomes
              </h4>
              <div className="space-y-1 text-xs">
                {data.crmSummary.leadStatuses.slice(0, 5).map((st) => (
                  <div key={st.name} className="flex justify-between">
                    <span className="text-slate-600">{st.name}</span>
                    <span className="font-bold">{st.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 6. Real-Time User Interaction Stream */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <h2 className="text-sm font-extrabold text-[#171B36] mb-3 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-600" />
              Recent User Interactions (Latest 30)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                    <th className="py-2 pr-3">Time</th>
                    <th className="py-2 px-2">Event</th>
                    <th className="py-2 px-2">Page</th>
                    <th className="py-2 px-2">Interaction Detail</th>
                    <th className="py-2 pl-2">Device / Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.recentActivity.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-2 pr-3 text-slate-500 whitespace-nowrap">
                        {new Date(ev.createdAt).toLocaleTimeString()}
                      </td>
                      <td className="py-2 px-2">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-[#3B43DC]">
                          {ev.eventType}
                        </span>
                      </td>
                      <td className="py-2 px-2 font-mono text-slate-700">
                        {ev.pagePath}
                      </td>
                      <td className="py-2 px-2 text-slate-600">
                        {ev.elementText ||
                          (ev.durationMs
                            ? `Time: ${fmtDuration(ev.durationMs)}, Scroll: ${ev.scrollPct ?? 0}%`
                            : ev.scrollPct
                            ? `Scrolled ${ev.scrollPct}%`
                            : "-")}
                      </td>
                      <td className="py-2 pl-2 text-slate-500">
                        {ev.deviceType || "desktop"}
                        {ev.utmSource ? ` • ${ev.utmSource}` : ""}
                      </td>
                    </tr>
                  ))}
                  {data.recentActivity.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-500">
                        No recent events captured yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
