"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowRight, Search } from "lucide-react";
import { ACADEMIC_BOARDS, LEAD_STATUS_LABELS } from "@/lib/constants";

interface LeadRow {
  id: string;
  referenceCode: string;
  classGrade: string;
  board: string;
  subjects: string[];
  teachingMode: string;
  locality: string;
  status: string;
  slaDueAt: string;
  createdAt: string;
  parent: { name: string; mobile: string };
  assignedStaff: { id: string; name: string } | null;
  _count: { matches: number; placements: number };
}

export function LeadsBoardClient() {
  const searchParams = useSearchParams();
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(searchParams.get("status") || "ALL");
  const [board, setBoard] = useState("ALL");
  const [overdueOnly, setOverdueOnly] = useState(
    searchParams.get("overdue") === "true"
  );
  const [q, setQ] = useState("");

  async function loadLeads() {
    setLoading(true);
    const params = new URLSearchParams();
    if (status !== "ALL") params.set("status", status);
    if (board !== "ALL") params.set("board", board);
    if (overdueOnly) params.set("overdue", "true");
    if (q.trim()) params.set("q", q.trim());

    try {
      const res = await fetch(`/api/admin/leads?${params.toString()}`);
      const data = await res.json();
      setLeads(data.leads || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, board, overdueOnly]);

  const nowMs = Date.now();

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#171B36]">
            Parent Tuition Leads
          </h1>
          <p className="text-xs text-slate-500">
            Review requirements, enforce 24h contact SLA, and shortlist verified tutors.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[200px] border border-slate-200 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadLeads()}
            placeholder="Search ref ID, parent, mobile, locality..."
            className="w-full text-sm focus:outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
        >
          <option value="ALL">All Statuses</option>
          {Object.entries(LEAD_STATUS_LABELS).map(([k, lbl]) => (
            <option key={k} value={k}>
              {lbl}
            </option>
          ))}
        </select>

        <select
          value={board}
          onChange={(e) => setBoard(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold bg-white"
        >
          <option value="ALL">All Boards</option>
          {ACADEMIC_BOARDS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 bg-red-50 px-3 py-2 rounded-xl cursor-pointer">
          <input
            type="checkbox"
            checked={overdueOnly}
            onChange={(e) => setOverdueOnly(e.target.checked)}
          />
          Overdue SLA Only
        </label>

        <button
          type="button"
          onClick={loadLeads}
          className="rounded-xl bg-[#3B43DC] text-white px-4 py-2 text-xs font-bold"
        >
          Search
        </button>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
              <th className="py-3 px-4">Reference / Parent</th>
              <th className="py-3 px-4">Academic Need</th>
              <th className="py-3 px-4">Locality &amp; Mode</th>
              <th className="py-3 px-4">Status / SLA</th>
              <th className="py-3 px-4">Matches</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                  Loading leads...
                </td>
              </tr>
            ) : leads.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-xs text-slate-500">
                  No leads match the selected filters.
                </td>
              </tr>
            ) : (
              leads.map((lead) => {
                const isOverdue =
                  ["NEW", "CONTACTED"].includes(lead.status) &&
                  new Date(lead.slaDueAt).getTime() < nowMs;
                return (
                  <tr key={lead.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <p className="font-mono text-xs font-bold text-[#3B43DC]">
                        {lead.referenceCode}
                      </p>
                      <p className="font-bold text-[#171B36]">{lead.parent.name}</p>
                      <p className="text-xs text-slate-500">{lead.parent.mobile}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#171B36]">
                        {lead.classGrade} • {lead.board}
                      </p>
                      <p className="text-xs text-slate-500">
                        {lead.subjects.join(", ")}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">{lead.locality}</p>
                      <p className="text-xs text-slate-500">
                        {lead.teachingMode.replace("_", " ")}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-[#3B43DC]">
                        {LEAD_STATUS_LABELS[lead.status] || lead.status}
                      </span>
                      {isOverdue && (
                        <span className="mt-1 flex items-center gap-1 text-[11px] font-bold text-red-600">
                          <AlertTriangle className="w-3 h-3" />
                          SLA Overdue
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-600">
                      {lead._count.matches} shortlisted
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/leads/${lead.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#FF6B1A] hover:bg-[#E55A0E] text-white px-3 py-1.5 text-xs font-bold transition"
                      >
                        Manage &amp; Match
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
