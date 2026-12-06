"use client";

import { useState } from "react";
import { BellRing, CheckCircle2 } from "lucide-react";
import { captureAndGetUtms, trackEvent } from "@/lib/analytics-client";

export function SubscribeBox() {
  const [contact, setContact] = useState("");
  const [role, setRole] = useState<"PARENT" | "TUTOR">("PARENT");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmed = contact.trim();
    const isEmail = trimmed.includes("@");
    const payload = {
      email: isEmail ? trimmed : "",
      mobile: isEmail ? "" : trimmed,
      role,
      sourcePage: typeof window !== "undefined" ? window.location.pathname : "/",
      utmSource: captureAndGetUtms().utmSource,
      honeypot,
    };

    setLoading(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not subscribe");
      } else {
        setSuccess(data.message || "Subscribed!");
        setContact("");
        trackEvent({
          eventType: "FORM_SUBMIT",
          elementId: "footer_subscribe",
          elementText: `Subscribed (${role})`,
          metadata: { form: "subscriber", role },
        });
      }
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
      <div className="flex items-center gap-2 text-white font-bold text-sm mb-1.5">
        <BellRing className="w-4 h-4 text-[#FF6B1A]" />
        Get Hyderabad Fee Guide &amp; Tutor Alerts
      </div>
      <p className="text-xs text-slate-400 mb-3">
        Subscribe for locality fee benchmarks, exam study plans, and tutor openings.
      </p>

      <form onSubmit={handleSubscribe} className="space-y-2.5">
        <input
          type="text"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
        />

        <div className="flex gap-2">
          {(["PARENT", "TUTOR"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`flex-1 rounded-lg py-1.5 text-[11px] font-bold border transition ${
                role === r
                  ? "bg-[#3B43DC] border-[#3B43DC] text-white"
                  : "bg-transparent border-white/15 text-slate-300 hover:border-white/30"
              }`}
            >
              I&apos;m a {r === "PARENT" ? "Parent" : "Tutor"}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Email or 10-digit mobile"
            className="flex-1 rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6B1A]"
          />
          <button
            type="submit"
            disabled={loading}
            className="btn-smooth rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] disabled:opacity-60 text-white px-4 py-2 text-xs font-bold shrink-0"
          >
            {loading ? "Saving..." : "Subscribe"}
          </button>
        </div>

        {error && <p className="text-[11px] text-red-300">{error}</p>}
        {success && (
          <p className="text-[11px] text-emerald-300 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            {success}
          </p>
        )}
      </form>
    </div>
  );
}
