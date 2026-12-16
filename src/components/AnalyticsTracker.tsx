"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackEvent } from "@/lib/analytics-client";

const SCROLL_MILESTONES = [25, 50, 75, 100];

export function AnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pageEnterRef = useRef<number>(Date.now());
  const maxScrollRef = useRef<number>(0);
  const reachedMilestonesRef = useRef<Set<number>>(new Set());
  const exitSentRef = useRef<boolean>(false);
  const currentPathRef = useRef<string>(pathname);

  // Track route page views + scroll depth + time on page
  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/parent")) return;

    currentPathRef.current = pathname;
    pageEnterRef.current = Date.now();
    maxScrollRef.current = 0;
    reachedMilestonesRef.current = new Set();
    exitSentRef.current = false;

    trackEvent({
      eventType: "PAGE_VIEW",
      pagePath: pathname,
    });

    function computeScrollPct(): number {
      const docEl = document.documentElement;
      const scrollTop = window.scrollY || docEl.scrollTop || 0;
      const scrollHeight = docEl.scrollHeight - window.innerHeight;
      if (scrollHeight <= 0) return 100;
      return Math.min(100, Math.max(0, Math.round((scrollTop / scrollHeight) * 100)));
    }

    function onScroll() {
      const pct = computeScrollPct();
      if (pct > maxScrollRef.current) {
        maxScrollRef.current = pct;
      }
      for (const milestone of SCROLL_MILESTONES) {
        if (pct >= milestone && !reachedMilestonesRef.current.has(milestone)) {
          reachedMilestonesRef.current.add(milestone);
          trackEvent({
            eventType: "SCROLL_DEPTH",
            pagePath: currentPathRef.current,
            scrollPct: milestone,
          });
        }
      }
    }

    function sendExit() {
      if (exitSentRef.current) return;
      exitSentRef.current = true;
      const durationMs = Math.min(
        1800000,
        Math.max(0, Date.now() - pageEnterRef.current)
      );
      const scrollPct = Math.max(maxScrollRef.current, computeScrollPct());
      trackEvent({
        eventType: "PAGE_EXIT",
        pagePath: currentPathRef.current,
        durationMs,
        scrollPct,
        useBeacon: true,
      });
    }

    function onVisibilityChange() {
      if (document.visibilityState === "hidden") {
        sendExit();
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", sendExit);

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", sendExit);
      sendExit();
    };
  }, [pathname, searchParams]);

  // Global delegated click tracking for CTAs, WhatsApp links, and Phone Call links
  useEffect(() => {
    function onDocumentClick(e: MouseEvent) {
      if (/^\/(admin|parent)(\/|$)/.test(window.location.pathname)) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const anchor = target.closest("a, button") as
        | HTMLAnchorElement
        | HTMLButtonElement
        | null;
      if (!anchor) return;

      const href =
        anchor instanceof HTMLAnchorElement ? anchor.getAttribute("href") || "" : "";
      const text = (anchor.textContent || "").trim().replace(/\s+/g, " ").slice(0, 120);
      const trackAttr = anchor.getAttribute("data-track") || undefined;

      if (href.includes("wa.me") || href.includes("whatsapp.com")) {
        trackEvent({
          eventType: "WHATSAPP_CLICK",
          elementId: trackAttr || "whatsapp_link",
          elementText: text || "WhatsApp CTA",
          metadata: { href: href.slice(0, 120) },
        });
        return;
      }

      if (href.startsWith("tel:")) {
        trackEvent({
          eventType: "CALL_CLICK",
          elementId: trackAttr || "phone_link",
          elementText: text || href,
        });
        return;
      }

      if (
        trackAttr ||
        href.startsWith("/find-a-tutor") ||
        href.startsWith("/become-a-tutor") ||
        href.startsWith("/areas/") ||
        href.startsWith("/tutors/")
      ) {
        trackEvent({
          eventType: "CTA_CLICK",
          elementId: trackAttr || href.slice(0, 80),
          elementText: text || href,
          metadata: href ? { target: href.slice(0, 120) } : undefined,
        });
      }
    }

    document.addEventListener("click", onDocumentClick, { capture: true });
    return () => document.removeEventListener("click", onDocumentClick, { capture: true });
  }, []);

  return null;
}
