"use client";

import { useState } from "react";
import Link from "next/link";
import { OtpVerifier } from "@/components/OtpVerifier";

export function Login({ empty }: { empty: boolean }) {
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  return (
    <section className="max-w-md mx-auto rounded-3xl border border-indigo-100 bg-white p-5 sm:p-8 shadow-sm space-y-5">
      <h1 className="text-3xl font-extrabold text-brand-ink">Parent login</h1>
      {empty && <p role="status" className="rounded-xl bg-amber-50 p-3 text-sm">No requests found for that number. Try your original number or <Link className="underline" href="/find-a-tutor">find a tutor</Link>.</p>}
      <p>Use the mobile number from your tutor request to see your shortlist, fees and visits.</p>
      <label className="block text-sm font-bold">Indian mobile number
        <input type="tel" autoComplete="tel" value={mobile} placeholder="10-digit mobile number"
          className="mt-2 block w-full rounded-xl border border-slate-300 p-3 font-normal"
          onChange={e => {setMobile(e.target.value); setCode("");}} />
      </label>
      <OtpVerifier key={mobile} mobile={mobile} purpose="PARENT_LOGIN" otpCode={code}
        onOtpCodeChange={setCode} verified={false}
        onVerifiedChange={ok => { if (ok) window.location.replace("/parent?verified=1"); }} />
      <p className="text-sm">Changed your number? <Link href="/contact" className="text-brand-indigo underline">Contact a counselor</Link></p>
    </section>
  );
}
