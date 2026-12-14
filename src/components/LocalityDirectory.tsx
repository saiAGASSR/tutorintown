"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Search } from "lucide-react";
import type { PublicAreaItem } from "@/lib/public-data";

type Area = Pick<PublicAreaItem, "locality" | "slug" | "zone" | "pincodes">;

function normalize(value: string) {
  return value.toLowerCase().replace(/[\s-]/g, "");
}

export function LocalityDirectory({ areas, preview = false }: { areas: Area[]; preview?: boolean }) {
  const [query, setQuery] = useState("");
  const term = normalize(query);
  const matches = term
    ? areas.filter(area => normalize(area.locality).includes(term) || area.pincodes.some(code => code.startsWith(term)))
    : preview ? areas.slice(0, 12) : areas;
  const groups = new Map<string, Area[]>();

  for (const area of matches) {
    const group = preview ? "" : area.zone;
    const list = groups.get(group) ?? [];
    list.push(area);
    groups.set(group, list);
  }

  return (
    <div>
      <label className="flex items-center gap-3 px-4 mb-5 rounded-2xl border border-slate-300 bg-white focus-within:border-brand-indigo focus-within:ring-4 focus-within:ring-indigo-100 transition-shadow">
        <Search className="size-5 shrink-0 text-brand-indigo" />
        <input
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search by locality or pincode"
          aria-label="Search Hyderabad areas by locality or pincode"
          className="w-full min-w-0 py-3 text-base sm:text-sm outline-none placeholder:text-slate-500"
        />
      </label>
      <p role="status" className="sr-only">
        {term && `${matches.length} matching ${matches.length === 1 ? "area" : "areas"}`}
      </p>
      {matches.length === 0 && (
        <div className="rounded-2xl bg-indigo-50 p-5 text-sm">
          <p className="font-semibold">No matching area found. Try a nearby locality or a different pincode.</p>
          <Link href="/find-a-tutor" className="mt-3 inline-flex items-center gap-2 text-brand-indigo font-bold">
            Ask about your area <ArrowRight className="size-4" />
          </Link>
        </div>
      )}
      {Array.from(groups, ([zone, localities]) => (
        <div key={zone} className="mb-8 last:mb-0">
          {zone && <h2 className="text-xl font-extrabold tracking-tight mb-4">{zone}</h2>}
          <div className={`grid gap-3 ${preview ? "grid-cols-2 sm:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
            {localities.map(area => (
              <Link
                key={area.slug}
                href={`/areas/hyderabad/${area.slug}`}
                className="group card-interactive-sm rounded-2xl border border-slate-200 bg-white hover:border-brand-indigo hover:bg-indigo-50/40 px-3 sm:px-4 py-3"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-bold text-sm text-brand-ink group-hover:text-brand-indigo transition-colors [overflow-wrap:anywhere]">
                    {area.locality}
                  </span>
                  <MapPin className="size-4 text-orange-600 shrink-0 transition-transform motion-safe:group-hover:-translate-y-1" />
                </div>
                <span className="block text-xs text-slate-600 mt-1">
                  {preview && !term ? area.zone : area.pincodes.join(", ") || area.zone}
                </span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
