"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Phone,
  Sparkles,
  UserPlus,
} from "lucide-react";
import {
  BRAND,
  LEAD_STATUS_LABELS,
  LOST_REASON_OPTIONS,
} from "@/lib/constants";

interface MatchSuggestion {
  tutorId: string;
  score: number;
  tier: "STRONG" | "GOOD" | "NEAR_MATCH";
  breakdown: Record<string, number>;
  reasons: string[];
  warnings: string[];
  shortlistStatus: string | null;
  tutor: {
    id: string;
    referenceCode: string;
    fullName: string;
    mobile: string;
    whatsapp: string;
    locality: string;
    subjects: string[];
    boards: string[];
    totalExpYears: number;
    expectedFeeMin: number | null;
    expectedFeeMax: number | null;
    internalMinFee: number | null;
    feeUnit: string;
    rating: number;
    status: string;
  };
}

export function LeadDetailClient({ leadId }: { leadId: string }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [lead, setLead] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [comms, setComms] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<MatchSuggestion[]>([]);
  const [includePending, setIncludePending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Editable CRM fields
  const [status, setStatus] = useState("");
  const [lostReason, setLostReason] = useState("");
  const [notes, setNotes] = useState("");
  const [nextFollowUp, setNextFollowUp] = useState("");

  // New comm log
  const [commChannel, setCommChannel] = useState<"CALL" | "WHATSAPP" | "EMAIL" | "SYSTEM">("CALL");
  const [commSummary, setCommSummary] = useState("");

  // Placement modal/inline form
  const [placementTutorId, setPlacementTutorId] = useState("");
  const [agreedFee, setAgreedFee] = useState("7000");
  const [commissionType, setCommissionType] = useState("PERCENTAGE_FIRST_MONTH");
  const [commissionAmount, setCommissionAmount] = useState("3500");

  async function loadAll() {
    setLoading(true);
    try {
      const [leadRes, sugRes] = await Promise.all([
        fetch(`/api/admin/leads/${leadId}`),
        fetch(
          `/api/admin/leads/${leadId}/match-suggestions?includePending=${includePending}`
        ),
      ]);
      const leadData = await leadRes.json();
      const sugData = await sugRes.json();
      if (leadData.lead) {
        setLead(leadData.lead);
        setComms(leadData.communications || []);
        setStatus(leadData.lead.status);
        setLostReason(leadData.lead.lostReason || "");
        setNotes(leadData.lead.additionalNotes || "");
        setNextFollowUp(
          leadData.lead.nextFollowUpAt
            ? leadData.lead.nextFollowUpAt.slice(0, 16)
            : ""
        );
      }
      setSuggestions(sugData.suggestions || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leadId, includePending]);

  async function handleSaveLead(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          lostReason: status === "LOST" ? lostReason : null,
          additionalNotes: notes,
          nextFollowUpAt: nextFollowUp ? new Date(nextFollowUp).toISOString() : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Update failed");
      } else {
        setMessage("Lead updated.");
        await loadAll();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleShortlist(
    tutorId: string,
    nextStatus: string = "SHORTLISTED"
  ) {
    setError(null);
    const res = await fetch(`/api/admin/leads/${leadId}/shortlist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tutorId, status: nextStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not update shortlist");
    } else {
      setMessage(`Tutor status updated to ${nextStatus}`);
      await loadAll();
    }
  }

  async function handleAddComm(e: React.FormEvent) {
    e.preventDefault();
    if (!commSummary.trim()) return;
    const res = await fetch("/api/admin/communications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entityType: "LEAD",
        entityId: leadId,
        channel: commChannel,
        direction: "OUTBOUND",
        summary: commSummary,
      }),
    });
    if (res.ok) {
      setCommSummary("");
      await loadAll();
    }
  }

  async function handleCreatePlacement(e: React.FormEvent) {
    e.preventDefault();
    if (!placementTutorId) return;
    setError(null);
    const res = await fetch("/api/admin/placements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requirementId: leadId,
        tutorId: placementTutorId,
        agreedMonthlyFee: Number(agreedFee),
        commissionType,
        commissionAmount: Number(commissionAmount),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to create placement");
    } else {
      setMessage("Placement confirmed and classes started!");
      setPlacementTutorId("");
      await loadAll();
    }
  }

  if (loading && !lead) {
    return <p className="text-sm text-slate-500 p-6">Loading lead workspace...</p>;
  }

  if (!lead) {
    return <p className="text-sm text-red-600 p-6">Lead not found.</p>;
  }

  const parentWaUrl = `https://wa.me/91${lead.parent.whatsapp}?text=${encodeURIComponent(
    `Hello ${lead.parent.name}, this is ${BRAND.name} regarding your tuition enquiry (${lead.referenceCode}) for ${lead.classGrade} (${lead.subjects.join(", ")}) in ${lead.locality}.`
  )}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/leads"
            transitionTypes={["return"]}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#3B43DC] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Leads
          </Link>
          <h1 className="text-2xl font-extrabold text-[#171B36]">
            {lead.parent.name}{" "}
            <span className="font-mono text-base text-[#FF6B1A]">
              ({lead.referenceCode})
            </span>
          </h1>
          <p className="text-xs text-slate-500">
            {lead.classGrade} • {lead.board} • {lead.subjects.join(", ")} •{" "}
            {lead.locality} ({lead.teachingMode.replace("_", " ")})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`tel:+91${lead.parent.mobile}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 text-white px-4 py-2 text-xs font-bold"
          >
            <Phone className="w-3.5 h-3.5" />
            Call {lead.parent.mobile}
          </a>
          <a
            href={parentWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] text-white px-4 py-2 text-xs font-bold"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp Parent
          </a>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" />
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Lead Summary + CRM Update + Comm Log */}
        <div className="xl:col-span-5 space-y-5">
          {/* Requirement Details */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 text-xs">
            <h2 className="text-sm font-extrabold text-[#171B36]">
              Requirement Summary
            </h2>
            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-slate-600">
              <div>
                <strong className="text-slate-800 block">Schedule</strong>
                {lead.preferredDays.join(", ") || "Flexible"}
                <br />
                {lead.timeSlots.join(", ")}
              </div>
              <div>
                <strong className="text-slate-800 block">Budget &amp; Prefs</strong>
                {lead.feeRangeMin || "?"}–{lead.feeRangeMax || "?"} INR ({lead.feeUnit})
                <br />
                Tutor Pref: {lead.tutorGenderPref || "Any"}
              </div>
              <div>
                <strong className="text-slate-800 block">Location</strong>
                {lead.locality}, {lead.city} {lead.pincode || ""}
                {lead.approxLandmark ? ` (${lead.approxLandmark})` : ""}
              </div>
              <div>
                <strong className="text-slate-800 block">UTM / Source</strong>
                {lead.utmSource || "Direct"} / {lead.utmCampaign || "-"}
              </div>
            </div>
          </div>

          {/* Pipeline Update Form */}
          <form
            onSubmit={handleSaveLead}
            className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4"
          >
            <h2 className="text-sm font-extrabold text-[#171B36]">
              Lead Status &amp; Follow-Up
            </h2>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pipeline Stage
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {Object.entries(LEAD_STATUS_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>

            {status === "LOST" && (
              <div>
                <label className="block text-xs font-bold text-red-700 mb-1">
                  Lost Reason (Required) *
                </label>
                <select
                  value={lostReason}
                  onChange={(e) => setLostReason(e.target.value)}
                  className="w-full rounded-xl border border-red-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">Select reason...</option>
                  {LOST_REASON_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Next Follow-Up Reminder
              </label>
              <input
                type="datetime-local"
                value={nextFollowUp}
                onChange={(e) => setNextFollowUp(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Counselor Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#3B43DC] hover:bg-[#282FA8] text-white px-5 py-2.5 text-xs font-bold transition"
            >
              {saving ? "Saving..." : "Update Lead"}
            </button>
          </form>

          {/* Communication Log */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <h2 className="text-sm font-extrabold text-[#171B36]">
              Communication Log
            </h2>
            <form onSubmit={handleAddComm} className="space-y-2">
              <div className="flex gap-2">
                <select
                  value={commChannel}
                  onChange={(e) =>
                    setCommChannel(
                      e.target.value as "CALL" | "WHATSAPP" | "EMAIL" | "SYSTEM"
                    )
                  }
                  className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-semibold bg-white"
                >
                  <option value="CALL">Call</option>
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="EMAIL">Email</option>
                  <option value="SYSTEM">Internal Note</option>
                </select>
                <input
                  value={commSummary}
                  onChange={(e) => setCommSummary(e.target.value)}
                  placeholder="Log call outcome or note..."
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#FF6B1A] text-white px-3.5 py-2 text-xs font-bold"
                >
                  Add
                </button>
              </div>
            </form>

            <div className="space-y-2.5 max-h-64 overflow-y-auto">
              {comms.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs"
                >
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 mb-1">
                    <span>
                      {c.channel} • {c.loggedBy?.name || "System"}
                    </span>
                    <span>{new Date(c.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-slate-700">{c.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Rule-Based Matching Engine & Placement */}
        <div className="xl:col-span-7 space-y-5">
          {/* Shortlisted Matches */}
          {lead.matches?.length > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
              <h2 className="text-sm font-extrabold text-[#171B36]">
                Shortlisted Tutors ({lead.matches.length})
              </h2>
              <div className="space-y-3">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {lead.matches.map((m: any) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5 flex flex-wrap flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#171B36]">
                        {m.tutor.fullName}{" "}
                        <span className="font-mono text-xs text-slate-500">
                          ({m.tutor.referenceCode})
                        </span>{" "}
                        —{" "}
                        <span className="text-[#FF6B1A] font-extrabold">
                          {m.score}/100
                        </span>
                      </p>
                      <p className="text-xs text-slate-600">
                        {m.tutor.locality} • {m.tutor.mobile} • Status:{" "}
                        <strong>{m.status}</strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <select
                        value={m.status}
                        onChange={(e) => handleShortlist(m.tutor.id, e.target.value)}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="SHORTLISTED">Shortlisted</option>
                        <option value="CONTACTED">Tutor Contacted</option>
                        <option value="TUTOR_ACCEPTED">Tutor Accepted</option>
                        <option value="TUTOR_DECLINED">Tutor Declined</option>
                        <option value="SHARED_WITH_PARENT">Shared w/ Parent</option>
                        <option value="SELECTED">Selected</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setPlacementTutorId(m.tutor.id)}
                        className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-xs font-bold"
                      >
                        Confirm Placement
                      </button>
                    </div>
                    {["SHARED_WITH_PARENT", "SELECTED"].includes(m.status) && (
                      <form className="w-full space-y-2 text-sm" onSubmit={async e => {
                        e.preventDefault();
                        const fields = new FormData(e.currentTarget);
                        const demo = fields.get("demo");
                        setError(null);
                        setMessage(null);
                        try {
                          const res = await fetch(`/api/admin/leads/${leadId}/shortlist`, {
                            method: "PATCH", headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ match: m.id, quote: fields.get("quote"),
                              demo: demo ? demo + ":00+05:30" : null, photo: fields.has("photo") }),
                          });
                          if (!res.ok) return setError((await res.json()).error);
                          setMessage("Updated the parent dashboard.");
                          await loadAll();
                        } catch { setError("Could not save the quote. Please retry."); }
                      }}>
                        <label className="block">Quote visible to this family
                          <textarea className="w-full bg-white border rounded-lg p-2" required name="quote" maxLength={1500}
                            placeholder="Include lesson count, duration, total fees, cancellation terms and refund timing."
                            defaultValue={m.parentQuote || ""} />
                        </label>
                        <label className="block">Demo time (IST) <input type="datetime-local" name="demo"
                          defaultValue={m.demoAt ? new Date(Date.parse(m.demoAt) + 330 * 60000).toISOString().slice(0,16) : ""} /></label>
                        <label className="block"><input type="checkbox" name="photo" defaultChecked={m.sharePhoto} /> Tutor permits sharing their verified profile photo with this family</label>
                        {m.confirmedAt && <p className="font-bold text-emerald-700">Parent confirmed this visit. Saving changes requires confirmation again.</p>}
                        <button className="rounded-lg bg-indigo-600 text-white px-3 py-2">Publish to parent dashboard</button>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Create Placement Form (triggered from shortlisted match) */}
          {placementTutorId && (
            <form
              onSubmit={handleCreatePlacement}
              className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-3"
            >
              <h3 className="text-sm font-extrabold text-emerald-950">
                Record Confirmed Placement
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    Agreed Monthly Fee (INR)
                  </label>
                  <input
                    type="number"
                    required
                    value={agreedFee}
                    onChange={(e) => setAgreedFee(e.target.value)}
                    className="w-full rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    Commission Model
                  </label>
                  <select
                    value={commissionType}
                    onChange={(e) => setCommissionType(e.target.value)}
                    className="w-full rounded-lg border border-emerald-300 bg-white px-2 py-1.5 text-xs"
                  >
                    <option value="PERCENTAGE_FIRST_MONTH">First Month %</option>
                    <option value="FLAT_FEE">Flat Fee</option>
                    <option value="NONE">None</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-900 mb-1">
                    Commission Amount (INR)
                  </label>
                  <input
                    type="number"
                    required
                    value={commissionAmount}
                    onChange={(e) => setCommissionAmount(e.target.value)}
                    className="w-full rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-sm"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-700 text-white px-4 py-2 text-xs font-bold"
                >
                  Save Placement
                </button>
                <button
                  type="button"
                  onClick={() => setPlacementTutorId("")}
                  className="rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-900"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Ranked Tutor Suggestions */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#171B36] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#FF6B1A]" />
                  Rule-Based Tutor Match Suggestions
                </h2>
                <p className="text-xs text-slate-500">
                  100-pt weighted score: Subject (30) + Grade (20) + Mode (15) + Locality (15) + Board (10) + Time (5) + Fee (5).
                </p>
              </div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={includePending}
                  onChange={(e) => setIncludePending(e.target.checked)}
                />
                Include unapproved tutors
              </label>
            </div>

            <div className="space-y-3">
              {suggestions.map((s) => (
                <div
                  key={s.tutorId}
                  className="rounded-2xl border border-slate-200 p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/tutors/${s.tutorId}`}
                          className="font-extrabold text-sm text-[#171B36] hover:text-[#3B43DC]"
                        >
                          {s.tutor.fullName}
                        </Link>
                        <span className="font-mono text-[11px] text-slate-400">
                          {s.tutor.referenceCode}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                            s.tier === "STRONG"
                              ? "bg-emerald-100 text-emerald-800"
                              : s.tier === "GOOD"
                              ? "bg-indigo-100 text-[#3B43DC]"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {s.score}/100 ({s.tier.replace("_", " ")})
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {s.tutor.locality} • {s.tutor.totalExpYears} yrs exp • Min fee{" "}
                        {s.tutor.internalMinFee || s.tutor.expectedFeeMin || "-"} INR ({s.tutor.feeUnit})
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={Boolean(s.shortlistStatus)}
                      onClick={() => handleShortlist(s.tutorId, "SHORTLISTED")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] disabled:bg-slate-200 disabled:text-slate-600 text-white px-3.5 py-2 text-xs font-bold transition"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {s.shortlistStatus ? s.shortlistStatus : "Shortlist"}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {s.reasons.map((r) => (
                      <span
                        key={r}
                        className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium"
                      >
                        ✓ {r}
                      </span>
                    ))}
                    {s.warnings.map((w) => (
                      <span
                        key={w}
                        className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-medium"
                      >
                        ! {w}
                      </span>
                    ))}
                  </div>
                </div>
              ))}

              {suggestions.length === 0 && (
                <p className="text-xs text-slate-500 py-4">
                  No approved tutors found yet. Toggle &ldquo;Include unapproved
                  tutors&rdquo; or approve tutors in the Tutors tab.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
