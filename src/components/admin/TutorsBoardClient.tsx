"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, FileText, Search } from "lucide-react";
import { SUBJECT_OPTIONS, TUTOR_STATUS_LABELS } from "@/lib/constants";

interface TutorRow {
  id: string;
  referenceCode: string;
  fullName: string;
  mobile: string;
  locality: string;
  subjects: string[];
  boards: string[];
  totalExpYears: number;
  status: string;
  rating: number;
  documents: { id: string; docType: string; reviewStatus: string }[];
  _count: { matches: number; placements: number };
}

export function TutorsBoardClient() {
  const searchParams = useSearchParams();
  const [tutors, setTutors] = useState<TutorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(searchParams.get("status") || "ALL");
  const [subject, setSubject] = useState("ALL");
  const [q, setQ] = useState("");

  async function loadTutors() {
    setLoading(true);
    const params = new URLSearchParams();
    if (status !== "ALL") params.set("status", status);
    if (subject !== "ALL") params.set("subject", subject);
    if (q.trim()) params.set("q", q.trim());

    try {
      const res = await fetch(`/api/admin/tutors?${params.toString()}`);
      const data = await res.json();
      setTutors(data.tutors || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTutors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, subject]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#171B36]">
          Tutor Database &amp; Verification Queue
        </h1>
        <p className="text-xs text-slate-500">
          Review tutor credentials, inspect private ID documents, and approve tutors for matching.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[200px] border border-slate-200 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadTutors()}
            placeholder="Search name, ref ID, mobile, locality..."
            className="w-full text-sm focus:outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
        >
          <option value="ALL">All Statuses</option>
          {Object.entries(TUTOR_STATUS_LABELS).map(([k, lbl]) => (
            <option key={k} value={k}>
              {lbl}
            </option>
          ))}
        </select>

        <select
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
        >
          <option value="ALL">All Subjects</option>
          {SUBJECT_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={loadTutors}
          className="rounded-xl bg-[#3B43DC] text-white px-4 py-2 text-xs font-bold"
        >
          Search
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
              <th className="py-3 px-4">Tutor / Ref</th>
              <th className="py-3 px-4">Subjects &amp; Boards</th>
              <th className="py-3 px-4">Locality &amp; Exp</th>
              <th className="py-3 px-4">Documents</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                  Loading tutors...
                </td>
              </tr>
            ) : tutors.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                  No tutors found.
                </td>
              </tr>
            ) : (
              tutors.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <p className="font-mono text-xs font-bold text-[#3B43DC]">
                      {t.referenceCode}
                    </p>
                    <p className="font-bold text-[#171B36]">{t.fullName}</p>
                    <p className="text-xs text-slate-500">{t.mobile}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-800">
                      {t.subjects.slice(0, 3).join(", ")}
                    </p>
                    <p className="text-xs text-slate-500">{t.boards.join(", ")}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-800">{t.locality}</p>
                    <p className="text-xs text-slate-500">
                      {t.totalExpYears} yrs exp • ★ {t.rating.toFixed(1)}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <FileText className="w-3.5 h-3.5 text-[#FF6B1A]" />
                      {t.documents.length} file(s)
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-block text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        t.status === "APPROVED" || t.status === "ACTIVE"
                          ? "bg-emerald-50 text-emerald-700"
                          : t.status === "REJECTED"
                          ? "bg-red-50 text-red-700"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {TUTOR_STATUS_LABELS[t.status] || t.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      href={`/admin/tutors/${t.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#3B43DC] hover:bg-[#282FA8] text-white px-3 py-1.5 text-xs font-bold transition"
                    >
                      Verify / Edit
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
