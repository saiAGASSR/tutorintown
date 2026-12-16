"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { trackEvent } from "@/lib/analytics-client";

type Delivery = {channel: string | null; forms: boolean; login: boolean};
let deliveryInfo: Promise<Delivery | null> | undefined;

interface OtpVerifierProps {
  mobile: string;
  purpose: "PARENT_LEAD" | "TUTOR_REG" | "PARENT_LOGIN";
  otpCode: string;
  onOtpCodeChange: (val: string) => void;
  verified: boolean;
  onVerifiedChange: (ok: boolean) => void;
}

export function OtpVerifier({
  mobile,
  purpose,
  otpCode,
  onOtpCodeChange,
  verified,
  onVerifiedChange,
}: OtpVerifierProps) {
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  useEffect(() => {
    deliveryInfo ??= fetch("/api/otp/send")
      .then(res=>res.ok ? res.json() : null).catch(()=>null);
    deliveryInfo.then(setDelivery);
  }, []);
  const unavailable = delivery && !(purpose === "PARENT_LOGIN" ? delivery.login : delivery.forms);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [sentOnce, setSentOnce] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const [channel, setChannel] = useState("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function handleSendOtp() {
    setError(null);
    setSending(true);
    const controller = new AbortController();
    request.current = controller;
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, purpose }),
      });
      const data = await res.json();
      if (controller.signal.aborted) return;
      if (!res.ok) {
        setError(data.error || "Could not send OTP");
      } else {
        onOtpCodeChange("");
        setChannel(data.channel);
        setSentOnce(true);
        setCooldown(30);
        setDevCode(data.devPreviewCode || null);
        trackEvent({
          eventType: "OTP_SENT",
          metadata: {
            form: purpose.toLowerCase(),
          },
        });
      }
    } catch {
      setError("Network error while sending OTP");
    } finally {
      setSending(false);
    }
  }

  async function handleVerifyOtp() {
    setError(null);
    setVerifying(true);
    const controller = new AbortController();
    request.current = controller;
    try {
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, purpose, code: otpCode }),
      });
      const data = await res.json();
      if (controller.signal.aborted) return;
      if (!res.ok) {
        setError(data.error || "Invalid OTP");
        onVerifiedChange(false);
      } else {
        onVerifiedChange(true);
        trackEvent({
          eventType: "OTP_VERIFIED",
          metadata: {
            form: purpose.toLowerCase(),
          },
        });
      }
    } catch {
      setError("Network error while verifying OTP");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#3B43DC]" />
          <span className="text-xs font-extrabold text-[#171B36]">
            {delivery?.channel === "WhatsApp" ? "Verify on WhatsApp" : "Verify mobile number"} *
          </span>
        </div>

        {verified ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Verified
          </span>
        ) : (
          <button
            type="button"
            disabled={!!unavailable || sending || verifying || cooldown > 0 || mobile.replace(/\D/g, "").length < 10}
            onClick={handleSendOtp}
            className="rounded-lg bg-[#3B43DC] hover:bg-[#282FA8] disabled:opacity-50 text-white px-3.5 py-1.5 text-xs font-bold transition"
          >
            {sending
              ? "Sending..."
              : cooldown > 0
              ? `Resend in ${cooldown}s`
              : sentOnce
              ? "Resend OTP"
              : "Send OTP"}
          </button>
        )}
      </div>

      {unavailable && !verified && (
        <p role="status" className="text-sm text-slate-700">Verification is temporarily unavailable. <a href="/contact" className="font-bold text-brand-indigo underline">Contact a counselor</a></p>
      )}
      {!unavailable && !verified && !sentOnce && delivery?.channel === "WhatsApp" && (
        <p className="text-sm text-slate-600">We’ll send a six-digit code to this number on WhatsApp.</p>
      )}
      {devCode && !verified && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
          <strong>Test code only. No SMS was sent.</strong>{" "}
          <button
            type="button"
            onClick={() => onOtpCodeChange(devCode)}
            className="font-mono font-extrabold underline ml-1"
          >
            {devCode}
          </button>{" "}
          (tap to fill)
        </div>
      )}

      {!verified && sentOnce && !devCode && (
        <p role="status" className="text-sm">Check {channel === "sms" ? "your text messages" : channel === "call" ? "your phone for a call" : "WhatsApp"} for the code.</p>
      )}
      {!verified && sentOnce && (
        <div className="flex items-center gap-2">
          <input
            type="text"
            inputMode="numeric" autoComplete="one-time-code" aria-label="6-digit OTP"
            maxLength={6}
            value={otpCode}
            onChange={(e) => onOtpCodeChange(e.target.value.replace(/\D/g, ""))}
            placeholder="6 digits"
            className="min-w-0 w-full flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-[#3B43DC]"
          />
          <button
            type="button"
            disabled={sending || verifying || otpCode.length !== 6}
            onClick={handleVerifyOtp}
            className="rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] disabled:opacity-50 text-white px-4 py-2 text-xs font-bold transition"
          >
            {verifying ? "Checking..." : "Verify"}
          </button>
        </div>
      )}

      {error && <p role="alert" className="text-sm font-medium text-red-700">{error} <a href="/contact" className="underline">Get help</a></p>}
    </div>
  );
}
