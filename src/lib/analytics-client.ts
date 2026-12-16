"use client";

import type { ANALYTICS_EVENT_TYPES } from "./validation";

type EventType = (typeof ANALYTICS_EVENT_TYPES)[number];

const VISITOR_KEY = "tit_visitor_id_v1";
const SESSION_KEY = "tit_session_id_v1";
const UTM_KEY = "tit_session_utm_v1";

function randomId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 14)}${Date.now().toString(36)}`;
}

export function getVisitorAndSessionIds(): {
  visitorId: string;
  sessionId: string;
} {
  if (typeof window === "undefined") {
    return { visitorId: "srv_anon", sessionId: "srv_sess" };
  }

  let visitorId = "";
  let sessionId = "";
  try {
    visitorId = localStorage.getItem(VISITOR_KEY) || "";
    if (!visitorId) {
      visitorId = randomId("v");
      localStorage.setItem(VISITOR_KEY, visitorId);
    }
  } catch {
    visitorId = randomId("v");
  }

  try {
    sessionId = sessionStorage.getItem(SESSION_KEY) || "";
    if (!sessionId) {
      sessionId = randomId("s");
      sessionStorage.setItem(SESSION_KEY, sessionId);
    }
  } catch {
    sessionId = randomId("s");
  }

  return { visitorId, sessionId };
}

export function getDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

export function captureAndGetUtms(): {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
} {
  if (typeof window === "undefined") return {};
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = {
      utmSource: params.get("utm_source") || undefined,
      utmMedium: params.get("utm_medium") || undefined,
      utmCampaign: params.get("utm_campaign") || undefined,
    };

    if (fromUrl.utmSource || fromUrl.utmMedium || fromUrl.utmCampaign) {
      sessionStorage.setItem(UTM_KEY, JSON.stringify(fromUrl));
      return fromUrl;
    }

    const stored = sessionStorage.getItem(UTM_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // Ignore storage issues
  }
  return {};
}

export interface TrackEventInput {
  eventType: EventType;
  pagePath?: string;
  pageTitle?: string;
  elementId?: string;
  elementText?: string;
  durationMs?: number;
  scrollPct?: number;
  metadata?: Record<string, string | number | boolean>;
  useBeacon?: boolean;
}

export function trackEvent(input: TrackEventInput): void {
  if (typeof window === "undefined") return;
  const pagePath = input.pagePath || window.location.pathname || "/";
  if (pagePath.startsWith("/admin") || pagePath.startsWith("/parent")) return;

  const { visitorId, sessionId } = getVisitorAndSessionIds();
  const utms = captureAndGetUtms();

  const payload = {
    events: [
      {
        visitorId,
        sessionId,
        eventType: input.eventType,
        pagePath: pagePath.slice(0, 200),
        pageTitle: (input.pageTitle ?? document.title ?? "").slice(0, 160) || undefined,
        elementId: input.elementId?.slice(0, 80),
        elementText: input.elementText?.slice(0, 120),
        durationMs: input.durationMs,
        scrollPct: input.scrollPct,
        deviceType: getDeviceType(),
        referrer: document.referrer ? document.referrer.slice(0, 300) : undefined,
        utmSource: utms.utmSource,
        utmMedium: utms.utmMedium,
        utmCampaign: utms.utmCampaign,
        metadata: input.metadata,
      },
    ],
  };

  // Optional GA4 / GTM bridge
  try {
    const w = window as unknown as {
      gtag?: (...args: unknown[]) => void;
      dataLayer?: unknown[];
    };
    if (typeof w.gtag === "function") {
      w.gtag("event", input.eventType.toLowerCase(), {
        page_path: pagePath,
        element_text: input.elementText,
        ...input.metadata,
      });
    } else if (Array.isArray(w.dataLayer)) {
      w.dataLayer.push({
        event: input.eventType.toLowerCase(),
        page_path: pagePath,
        ...input.metadata,
      });
    }
  } catch {
    // Ignore optional GA bridge error
  }

  const serialized = JSON.stringify(payload);
  try {
    if (input.useBeacon && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([serialized], { type: "application/json" });
      if (navigator.sendBeacon("/api/analytics/track", blob)) {
        return;
      }
    }
    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: serialized,
      keepalive: true,
    });
  } catch {
    // Never disrupt UX for telemetry failure
  }
}
