"use client";

import { useEffect, useState } from "react";

export function ContentModerationClient() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [reviews, setReviews] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [areas, setAreas] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [faqs, setFaqs] = useState<any[]>([]);

  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState("Parent — CBSE");
  const [locality, setLocality] = useState("Kondapur, Hyderabad");
  const [quote, setQuote] = useState("");

  async function load() {
    const res = await fetch("/api/admin/content");
    const data = await res.json();
    setReviews(data.reviews || []);
    setAreas(data.areas || []);
    setFaqs(data.faqs || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function patch(payload: Record<string, unknown>) {
    await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    await load();
  }

  async function handleAddReview(e: React.FormEvent) {
    e.preventDefault();
    await patch({
      type: "REVIEW_CREATE",
      authorName,
      authorRole,
      locality,
      rating: 5,
      quote,
    });
    setAuthorName("");
    setQuote("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#171B36]">
          Reviews, Service Areas &amp; FAQs
        </h1>
        <p className="text-xs text-slate-500">
          Moderate published testimonials, activate Hyderabad localities, and review FAQs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Testimonials */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-[#171B36]">
            Testimonials Moderation ({reviews.length})
          </h2>

          <form onSubmit={handleAddReview} className="space-y-2 bg-slate-50 p-3 rounded-xl">
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Parent / Tutor name"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                required
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="Locality"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
            <input
              required
              value={authorRole}
              onChange={(e) => setAuthorRole(e.target.value)}
              placeholder="Role e.g. Parent — Class 9 CBSE"
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <textarea
              required
              rows={2}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="Verified testimonial quote..."
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#FF6B1A] text-white px-3.5 py-1.5 text-xs font-bold"
            >
              Add Approved Testimonial
            </button>
          </form>

          <div className="space-y-2.5 max-h-80 overflow-y-auto">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-slate-200 p-3 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#171B36]">
                    {r.authorName} ({r.locality})
                  </span>
                  <select
                    value={r.status}
                    onChange={(e) =>
                      patch({
                        type: "REVIEW_STATUS",
                        id: r.id,
                        status: e.target.value,
                      })
                    }
                    className="rounded border border-slate-300 px-2 py-0.5 text-[11px] font-bold"
                  >
                    <option value="APPROVED">APPROVED</option>
                    <option value="PENDING">PENDING</option>
                    <option value="HIDDEN">HIDDEN</option>
                  </select>
                </div>
                <p className="text-slate-600">{r.quote}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Service Areas */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-[#171B36]">
            Hyderabad Service Areas ({areas.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-96 overflow-y-auto">
            {areas.map((a) => (
              <div
                key={a.id}
                className="rounded-xl border border-slate-200 px-3 py-2 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-[#171B36]">{a.locality}</p>
                  <p className="text-[11px] text-slate-500">{a.zone}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    patch({
                      type: "AREA_TOGGLE",
                      id: a.id,
                      isActive: !a.isActive,
                    })
                  }
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    a.isActive
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {a.isActive ? "Active" : "Paused"}
                </button>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-400">
            Published FAQs active: {faqs.length}
          </p>
        </div>
      </div>
    </div>
  );
}
