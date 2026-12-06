import { prisma } from "./prisma";

export type AnalyticsRange = "today" | "7d" | "30d" | "all";

export function getSinceDate(range: AnalyticsRange): Date | undefined {
  const now = new Date();
  if (range === "today") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    return start;
  }
  if (range === "7d") {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  if (range === "30d") {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
  return undefined;
}

export function formatDurationMs(ms: number): string {
  if (!ms || ms <= 0) return "0s";
  const totalSecs = Math.round(ms / 1000);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export interface RawAnalyticsEventLike {
  visitorId: string;
  sessionId: string;
  eventType: string;
  pagePath: string;
  elementText: string | null;
  durationMs: number | null;
  scrollPct: number | null;
  deviceType: string | null;
  referrer: string | null;
  utmSource: string | null;
  metadata: unknown;
  createdAt: Date;
}

export function computeBehaviorMetrics(events: RawAnalyticsEventLike[]) {
  const visitorSet = new Set<string>();
  const sessionSet = new Set<string>();
  const visitorSessions = new Map<string, Set<string>>();

  let pageViews = 0;
  let durationSum = 0;
  let durationCount = 0;
  let scrollSum = 0;
  let scrollCount = 0;

  let totalCtaClicks = 0;
  let whatsappClicks = 0;
  let callClicks = 0;
  let totalFormSubmissions = 0;

  // Per-page aggregation
  const pageMap = new Map<
    string,
    {
      views: number;
      visitors: Set<string>;
      durationSum: number;
      durationCount: number;
      scrollSum: number;
      scrollCount: number;
    }
  >();

  // Funnel sessions
  const parentSets = {
    visited: new Set<string>(),
    started: new Set<string>(),
    step2: new Set<string>(),
    step3: new Set<string>(),
    otpSent: new Set<string>(),
    otpVerified: new Set<string>(),
    submitted: new Set<string>(),
    abandoned: new Set<string>(),
  };

  const tutorSets = {
    visited: new Set<string>(),
    started: new Set<string>(),
    step2: new Set<string>(),
    step3: new Set<string>(),
    submitted: new Set<string>(),
    docUploaded: new Set<string>(),
    abandoned: new Set<string>(),
  };

  const ctaCounts = new Map<string, { elementText: string; eventType: string; count: number }>();
  const faqCounts = new Map<string, number>();
  const deviceCounts = new Map<string, number>();
  const sourceSessions = new Map<string, { sessions: Set<string>; conversions: number }>();
  const dailyMap = new Map<string, { pageViews: number; conversions: number }>();

  for (const ev of events) {
    visitorSet.add(ev.visitorId);
    sessionSet.add(ev.sessionId);

    const vs = visitorSessions.get(ev.visitorId) ?? new Set<string>();
    vs.add(ev.sessionId);
    visitorSessions.set(ev.visitorId, vs);

    const dayKey = ev.createdAt.toISOString().slice(0, 10);
    const dayEntry = dailyMap.get(dayKey) ?? { pageViews: 0, conversions: 0 };

    const meta = (ev.metadata && typeof ev.metadata === "object"
      ? ev.metadata
      : {}) as Record<string, unknown>;
    const formName = typeof meta.form === "string" ? meta.form : "";
    const stepNum = typeof meta.step === "number" ? meta.step : null;

    if (!pageMap.has(ev.pagePath)) {
      pageMap.set(ev.pagePath, {
        views: 0,
        visitors: new Set<string>(),
        durationSum: 0,
        durationCount: 0,
        scrollSum: 0,
        scrollCount: 0,
      });
    }
    const pStats = pageMap.get(ev.pagePath)!;

    if (ev.eventType === "PAGE_VIEW") {
      pageViews += 1;
      dayEntry.pageViews += 1;
      pStats.views += 1;
      pStats.visitors.add(ev.visitorId);

      const dev = ev.deviceType || "desktop";
      deviceCounts.set(dev, (deviceCounts.get(dev) ?? 0) + 1);

      const sourceLabel = ev.utmSource
        ? `UTM: ${ev.utmSource}`
        : ev.referrer
        ? safeHost(ev.referrer)
        : "Direct";
      const srcEntry = sourceSessions.get(sourceLabel) ?? {
        sessions: new Set<string>(),
        conversions: 0,
      };
      srcEntry.sessions.add(ev.sessionId);
      sourceSessions.set(sourceLabel, srcEntry);

      if (ev.pagePath.startsWith("/find-a-tutor")) {
        parentSets.visited.add(ev.sessionId);
      } else if (ev.pagePath.startsWith("/become-a-tutor")) {
        tutorSets.visited.add(ev.sessionId);
      }
    }

    if (ev.eventType === "PAGE_EXIT" && typeof ev.durationMs === "number" && ev.durationMs > 0) {
      durationSum += ev.durationMs;
      durationCount += 1;
      pStats.durationSum += ev.durationMs;
      pStats.durationCount += 1;
    }

    if (
      (ev.eventType === "PAGE_EXIT" || ev.eventType === "SCROLL_DEPTH") &&
      typeof ev.scrollPct === "number"
    ) {
      scrollSum += ev.scrollPct;
      scrollCount += 1;
      pStats.scrollSum += ev.scrollPct;
      pStats.scrollCount += 1;
    }

    if (ev.eventType === "CTA_CLICK") {
      totalCtaClicks += 1;
      const text = ev.elementText || ev.pagePath;
      const key = `${ev.eventType}:${text}`;
      const existing = ctaCounts.get(key) ?? {
        elementText: text,
        eventType: ev.eventType,
        count: 0,
      };
      existing.count += 1;
      ctaCounts.set(key, existing);
    }

    if (ev.eventType === "WHATSAPP_CLICK") {
      whatsappClicks += 1;
      totalCtaClicks += 1;
    }
    if (ev.eventType === "CALL_CLICK") {
      callClicks += 1;
      totalCtaClicks += 1;
    }

    if (ev.eventType === "FAQ_TOGGLE" && ev.elementText) {
      faqCounts.set(ev.elementText, (faqCounts.get(ev.elementText) ?? 0) + 1);
    }

    // Form Funnels
    if (formName === "parent_lead") {
      if (ev.eventType === "FORM_START") parentSets.started.add(ev.sessionId);
      if (ev.eventType === "FORM_STEP" && stepNum === 2) parentSets.step2.add(ev.sessionId);
      if (ev.eventType === "FORM_STEP" && stepNum === 3) parentSets.step3.add(ev.sessionId);
      if (ev.eventType === "OTP_SENT") parentSets.otpSent.add(ev.sessionId);
      if (ev.eventType === "OTP_VERIFIED") parentSets.otpVerified.add(ev.sessionId);
      if (ev.eventType === "FORM_SUBMIT") parentSets.submitted.add(ev.sessionId);
      if (ev.eventType === "FORM_ABANDON") parentSets.abandoned.add(ev.sessionId);
    }

    if (formName === "tutor_reg") {
      if (ev.eventType === "FORM_START") tutorSets.started.add(ev.sessionId);
      if (ev.eventType === "FORM_STEP" && stepNum === 2) tutorSets.step2.add(ev.sessionId);
      if (ev.eventType === "FORM_STEP" && stepNum === 3) tutorSets.step3.add(ev.sessionId);
      if (ev.eventType === "FORM_SUBMIT") tutorSets.submitted.add(ev.sessionId);
      if (ev.eventType === "DOC_UPLOADED") tutorSets.docUploaded.add(ev.sessionId);
      if (ev.eventType === "FORM_ABANDON") tutorSets.abandoned.add(ev.sessionId);
    }

    if (ev.eventType === "FORM_SUBMIT") {
      totalFormSubmissions += 1;
      dayEntry.conversions += 1;
      const sourceLabel = ev.utmSource ? `UTM: ${ev.utmSource}` : "Direct";
      const srcEntry = sourceSessions.get(sourceLabel) ?? {
        sessions: new Set<string>([ev.sessionId]),
        conversions: 0,
      };
      srcEntry.conversions += 1;
      sourceSessions.set(sourceLabel, srcEntry);
    }

    dailyMap.set(dayKey, dayEntry);
  }

  let returningVisitors = 0;
  for (const s of visitorSessions.values()) {
    if (s.size > 1) returningVisitors += 1;
  }

  const topPages = Array.from(pageMap.entries())
    .map(([pagePath, s]) => ({
      pagePath,
      views: s.views,
      uniqueVisitors: s.visitors.size,
      avgDurationMs: s.durationCount > 0 ? Math.round(s.durationSum / s.durationCount) : 0,
      avgScrollPct: s.scrollCount > 0 ? Math.round(s.scrollSum / s.scrollCount) : 0,
    }))
    .filter((p) => p.views > 0)
    .sort((a, b) => b.views - a.views)
    .slice(0, 15);

  const topCtas = Array.from(ctaCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const topFaqs = Array.from(faqCounts.entries())
    .map(([question, count]) => ({ question, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const devices = Array.from(deviceCounts.entries())
    .map(([deviceType, count]) => ({ deviceType, count }))
    .sort((a, b) => b.count - a.count);

  const trafficSources = Array.from(sourceSessions.entries())
    .map(([source, val]) => ({
      source,
      sessions: val.sessions.size,
      conversions: val.conversions,
    }))
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, 10);

  const dailyTrend = Array.from(dailyMap.entries())
    .map(([date, val]) => ({ date, ...val }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const uniqueVisitors = visitorSet.size;
  const uniqueSessions = sessionSet.size;
  const avgDurationMs = durationCount > 0 ? Math.round(durationSum / durationCount) : 0;
  const avgScrollPct = scrollCount > 0 ? Math.round(scrollSum / scrollCount) : 0;

  return {
    overview: {
      pageViews,
      uniqueVisitors,
      uniqueSessions,
      returningVisitors,
      avgDurationMs,
      avgScrollPct,
      totalCtaClicks,
      whatsappClicks,
      callClicks,
      totalFormSubmissions,
      visitToSubmissionRatePct:
        uniqueSessions > 0
          ? Number(((totalFormSubmissions / uniqueSessions) * 100).toFixed(1))
          : 0,
    },
    parentFunnel: {
      pageVisits: parentSets.visited.size,
      formStarts: parentSets.started.size,
      step2Count: parentSets.step2.size,
      step3Count: parentSets.step3.size,
      otpSent: parentSets.otpSent.size,
      otpVerified: parentSets.otpVerified.size,
      submitted: parentSets.submitted.size,
      abandoned: parentSets.abandoned.size,
    },
    tutorFunnel: {
      pageVisits: tutorSets.visited.size,
      formStarts: tutorSets.started.size,
      step2Count: tutorSets.step2.size,
      step3Count: tutorSets.step3.size,
      submitted: tutorSets.submitted.size,
      docUploaded: tutorSets.docUploaded.size,
      abandoned: tutorSets.abandoned.size,
    },
    topPages,
    topCtas,
    topFaqs,
    devices,
    trafficSources,
    dailyTrend,
  };
}

function safeHost(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    return u.hostname.replace(/^www\./, "") || "Referral";
  } catch {
    return "Referral";
  }
}

export async function getCompleteAdminAnalytics(range: AnalyticsRange) {
  const since = getSinceDate(range);
  const dateFilter = since ? { createdAt: { gte: since } } : {};

  const [
    events,
    recentEvents,
    leads,
    tutorsTotal,
    tutorsRange,
    placementsRange,
    contactEnquiriesCount,
    subscribersCount,
    marketingOptIns,
    parentSubscribers,
    tutorSubscribers,
    recentSubscribers,
  ] = await Promise.all([
    prisma.analyticsEvent.findMany({
      where: dateFilter,
      select: {
        visitorId: true,
        sessionId: true,
        eventType: true,
        pagePath: true,
        elementText: true,
        durationMs: true,
        scrollPct: true,
        deviceType: true,
        referrer: true,
        utmSource: true,
        metadata: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 25000,
    }),
    prisma.analyticsEvent.findMany({
      where: dateFilter,
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        eventType: true,
        pagePath: true,
        elementText: true,
        durationMs: true,
        scrollPct: true,
        deviceType: true,
        utmSource: true,
        createdAt: true,
      },
    }),
    prisma.tuitionRequirement.findMany({
      where: dateFilter,
      select: {
        status: true,
        lostReason: true,
        locality: true,
        subjects: true,
        board: true,
        teachingMode: true,
        utmSource: true,
      },
    }),
    prisma.tutorProfile.count(),
    prisma.tutorProfile.count({ where: dateFilter }),
    prisma.placement.count({ where: dateFilter }),
    prisma.contactEnquiry.count({ where: dateFilter }),
    prisma.subscriber.count({ where: { status: "ACTIVE", ...dateFilter } }),
    prisma.parentProfile.count({
      where: { marketingConsent: true, ...dateFilter },
    }),
    prisma.subscriber.count({
      where: { status: "ACTIVE", role: "PARENT", ...dateFilter },
    }),
    prisma.subscriber.count({
      where: { status: "ACTIVE", role: "TUTOR", ...dateFilter },
    }),
    prisma.subscriber.findMany({
      where: dateFilter,
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        email: true,
        mobile: true,
        role: true,
        locality: true,
        sourcePage: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  const behavior = computeBehaviorMetrics(events);

  // CRM aggregates across leads in range
  const statusMap = new Map<string, number>();
  const lostReasonMap = new Map<string, number>();
  const localityMap = new Map<string, number>();
  const subjectMap = new Map<string, number>();
  const boardMap = new Map<string, number>();

  for (const lead of leads) {
    statusMap.set(lead.status, (statusMap.get(lead.status) ?? 0) + 1);
    if (lead.lostReason) {
      lostReasonMap.set(
        lead.lostReason,
        (lostReasonMap.get(lead.lostReason) ?? 0) + 1
      );
    }
    localityMap.set(lead.locality, (localityMap.get(lead.locality) ?? 0) + 1);
    boardMap.set(lead.board, (boardMap.get(lead.board) ?? 0) + 1);
    for (const sub of lead.subjects) {
      subjectMap.set(sub, (subjectMap.get(sub) ?? 0) + 1);
    }
  }

  const toSortedList = (m: Map<string, number>, limit = 8) =>
    Array.from(m.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);

  return {
    range,
    overview: {
      ...behavior.overview,
      totalConversionsAllForms:
        leads.length + tutorsRange + subscribersCount + contactEnquiriesCount,
    },
    parentFunnel: behavior.parentFunnel,
    tutorFunnel: behavior.tutorFunnel,
    subscriptions: {
      subscribersCount,
      marketingOptIns,
      parentSubscribers,
      tutorSubscribers,
      recentSubscribers,
    },
    crmSummary: {
      leadsInRange: leads.length,
      tutorsInRange: tutorsRange,
      tutorsTotal,
      placementsInRange: placementsRange,
      contactEnquiriesInRange: contactEnquiriesCount,
      leadStatuses: toSortedList(statusMap, 12),
      lostReasons: toSortedList(lostReasonMap, 8),
      topLocalities: toSortedList(localityMap, 8),
      topSubjects: toSortedList(subjectMap, 8),
      topBoards: toSortedList(boardMap, 8),
    },
    topPages: behavior.topPages,
    topCtas: behavior.topCtas,
    topFaqs: behavior.topFaqs,
    devices: behavior.devices,
    trafficSources: behavior.trafficSources,
    dailyTrend: behavior.dailyTrend,
    recentActivity: recentEvents,
  };
}
