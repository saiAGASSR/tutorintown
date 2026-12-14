"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Lock,
  MessageCircle,
  Phone,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { BRAND, TUTOR_STATUS_LABELS } from "@/lib/constants";

export function TutorDetailClient({ tutorId }: { tutorId: string }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [tutor, setTutor] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [comms, setComms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [rating, setRating] = useState("4.5");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadTutor() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/tutors/${tutorId}`);
      const data = await res.json();
      if (data.tutor) {
        setTutor(data.tutor);
        setComms(data.communications || []);
        setStatus(data.tutor.status);
        setRating(String(data.tutor.rating ?? 4.5));
        setNotes(data.tutor.verificationNotes || "");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTutor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tutorId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/tutors/${tutorId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          rating: Number(rating),
          verificationNotes: notes,
        }),
      });
      if (res.ok) {
        setMsg("Tutor profile updated.");
        await loadTutor();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDocReview(docId: string, reviewStatus: "VERIFIED" | "REJECTED") {
    const res = await fetch(`/api/admin/documents/${docId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewStatus }),
    });
    if (res.ok) {
      setMsg(`Document marked ${reviewStatus}`);
      await loadTutor();
    }
  }

  if (loading && !tutor) {
    return <p className="text-sm text-slate-500 p-6">Loading tutor...</p>;
  }
  if (!tutor) {
    return <p className="text-sm text-red-600 p-6">Tutor not found.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/tutors"
            transitionTypes={["return"]}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#3B43DC] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Tutors
          </Link>
          <h1 className="text-2xl font-extrabold text-[#171B36]">
            {tutor.fullName}{" "}
            <span className="font-mono text-base text-[#FF6B1A]">
              ({tutor.referenceCode})
            </span>
          </h1>
          <p className="text-xs text-slate-500">
            {tutor.highestQualification} • {tutor.locality}, {tutor.city} ({tutor.maxTravelKm} km)
          </p>
        </div>

        <div className="flex gap-2">
          <a
            href={`tel:+91${tutor.mobile}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 text-white px-4 py-2 text-xs font-bold"
          >
            <Phone className="w-3.5 h-3.5" /> {tutor.mobile}
          </a>
          <a
            href={`https://wa.me/91${tutor.whatsapp}?text=${encodeURIComponent(
              `Hello ${tutor.fullName}, this is ${BRAND.name} regarding your tutor profile (${tutor.referenceCode}).`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] text-white px-4 py-2 text-xs font-bold"
          >
            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Tutor
          </a>
        </div>
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" /> {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Profile & Verification Actions */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 text-xs">
            <h2 className="text-sm font-extrabold text-[#171B36]">
              Teaching Capabilities &amp; Availability
            </h2>
            <p>
              <strong>Subjects:</strong> {tutor.subjects.join(", ")}
            </p>
            <p>
              <strong>Classes:</strong> {tutor.grades.join(", ")}
            </p>
            <p>
              <strong>Boards:</strong> {tutor.boards.join(", ")}
            </p>
            <p>
              <strong>Modes:</strong> {tutor.teachingModes.join(", ")}
            </p>
            <p>
              <strong>Reachable Localities:</strong>{" "}
              {tutor.reachableLocalities.join(", ")}
            </p>
            <p>
              <strong>Available Days:</strong> {tutor.availableDays.join(", ")}
            </p>
            <p>
              <strong>Time Slots:</strong> {tutor.availableTimeSlots.join(", ")}
            </p>
            <p>
              <strong>Fees:</strong> Expected {tutor.expectedFeeMin || "?"}–
              {tutor.expectedFeeMax || "?"} INR ({tutor.feeUnit}) |{" "}
              <strong>Internal Min:</strong> {tutor.internalMinFee || "-"} INR
            </p>
            <p className="pt-2 border-t border-slate-100 text-slate-600">
              <strong>Bio:</strong> {tutor.shortBio}
            </p>
          </div>

          <form
            onSubmit={handleSave}
            className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4"
          >
            <h2 className="text-sm font-extrabold text-[#171B36] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#FF6B1A]" />
              Verification &amp; Approval
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tutor Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {Object.entries(TUTOR_STATUS_LABELS).map(([k, lbl]) => (
                    <option key={k} value={k}>
                      {lbl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Internal Quality Rating (1–5)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Verification Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ID check remarks, intro call feedback..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#3B43DC] hover:bg-[#282FA8] text-white px-5 py-2.5 text-xs font-bold transition"
            >
              {saving ? "Saving..." : "Save Verification Decision"}
            </button>
          </form>
        </div>

        {/* Right: Private Verification Documents & History */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#171B36] flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-[#3B43DC]" />
                Private Verification Documents
              </h2>
              <span className="text-[11px] text-slate-500">
                Views logged in Audit Logs
              </span>
            </div>

            {tutor.documents.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                No documents uploaded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {tutor.documents.map((doc: any) => (
                  <div
                    key={doc.id}
                    className="rounded-xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-xs text-[#171B36]">
                        {doc.docType.replace("_", " ")} —{" "}
                        <span className="text-slate-500 font-normal">
                          {doc.originalName}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Status: <strong>{doc.reviewStatus}</strong> •{" "}
                        {Math.round(doc.sizeBytes / 1024)} KB
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`/api/admin/documents/${doc.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-[#3B43DC] hover:bg-indigo-50"
                      >
                        View <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDocReview(doc.id, "VERIFIED")}
                        className="rounded-lg bg-emerald-600 text-white px-2.5 py-1.5 text-xs font-bold"
                        title="Verify Document"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDocReview(doc.id, "REJECTED")}
                        className="rounded-lg bg-red-600 text-white px-2.5 py-1.5 text-xs font-bold"
                        title="Reject Document"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-[#171B36]">
              Activity &amp; Notes
            </h2>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {comms.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs"
                >
                  <p className="text-[10px] font-bold text-slate-400">
                    {c.channel} • {new Date(c.createdAt).toLocaleString()}
                  </p>
                  <p className="text-slate-700 mt-0.5">{c.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
