"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

interface PlacementRow {
  id: string;
  agreedMonthlyFee: number;
  commissionType: string;
  commissionAmount: number;
  status: string;
  replacementReason: string | null;
  createdAt: string;
  requirement: {
    id: string;
    referenceCode: string;
    classGrade: string;
    board: string;
    locality: string;
    subjects: string[];
    parent: { name: string; mobile: string };
  };
  tutor: {
    id: string;
    referenceCode: string;
    fullName: string;
    mobile: string;
  };
}

export function PlacementsClient() {
  const [placements, setPlacements] = useState<PlacementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [reasonDraft, setReasonDraft] = useState<Record<string, string>>({});

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/placements");
      const data = await res.json();
      setPlacements(data.placements || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/admin/placements/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        replacementReason:
          status === "REPLACEMENT_REQUESTED"
            ? reasonDraft[id] || "Parent requested tutor replacement"
            : undefined,
      }),
    });
    await load();
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#171B36]">
          Placements &amp; Replacement Tracker
        </h1>
        <p className="text-xs text-slate-500">
          Track agreed monthly tuition fees, consultancy commissions, follow-up satisfaction, and 7-day replacements.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
              <th className="py-3 px-4">Lead / Parent</th>
              <th className="py-3 px-4">Matched Tutor</th>
              <th className="py-3 px-4">Fee &amp; Commission</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-xs text-slate-500">
                  Loading placements...
                </td>
              </tr>
            ) : placements.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-xs text-slate-500">
                  No placements recorded yet. Confirm a placement from a Lead workspace.
                </td>
              </tr>
            ) : (
              placements.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4">
                    <Link
                      href={`/admin/leads/${p.requirement.id}`}
                      className="font-mono text-xs font-bold text-[#3B43DC] hover:underline"
                    >
                      {p.requirement.referenceCode}
                    </Link>
                    <p className="font-bold text-[#171B36]">
                      {p.requirement.parent.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {p.requirement.classGrade} • {p.requirement.locality}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <Link
                      href={`/admin/tutors/${p.tutor.id}`}
                      className="font-bold text-[#171B36] hover:text-[#3B43DC]"
                    >
                      {p.tutor.fullName}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {p.tutor.referenceCode} • {p.tutor.mobile}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <p className="font-bold text-[#171B36]">
                      Fee: ₹{p.agreedMonthlyFee}/mo
                    </p>
                    <p className="text-slate-500">
                      Commission: ₹{p.commissionAmount} ({p.commissionType})
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-[#3B43DC]">
                      {p.status}
                    </span>
                    {p.replacementReason && (
                      <p className="text-[11px] text-amber-700 mt-1">
                        {p.replacementReason}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {p.status === "ACTIVE" && (
                      <div className="flex flex-col items-end gap-1.5">
                        <div className="flex gap-1.5">
                          <input
                            value={reasonDraft[p.id] || ""}
                            onChange={(e) =>
                              setReasonDraft((prev) => ({
                                ...prev,
                                [p.id]: e.target.value,
                              }))
                            }
                            placeholder="Replacement note..."
                            className="rounded-lg border border-slate-300 px-2 py-1 text-xs w-36"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateStatus(p.id, "REPLACEMENT_REQUESTED")
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-amber-600 text-white px-2.5 py-1 text-xs font-bold"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStatus(p.id, "COMPLETED")}
                            className="rounded-lg bg-emerald-600 text-white px-2.5 py-1 text-xs font-bold"
                          >
                            Complete
                          </button>
                        </div>
                      </div>
                    )}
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
