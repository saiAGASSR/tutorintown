import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { BRAND } from "@/lib/constants";
import { getPublicHomeData } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hyderabad Areas We Serve — Home Tuition by Locality",
  description: `Browse Hyderabad localities served by ${BRAND.name} including Kondapur, Miyapur, Kukatpally, Chandanagar, Hafeezpet, Gachibowli, and Madhapur.`,
  alternates: { canonical: "/areas" },
};

export default async function AreasPage() {
  const { areas } = await getPublicHomeData();

  const grouped = new Map<string, typeof areas>();
  for (const area of areas) {
    const list = grouped.get(area.zone) ?? [];
    list.push(area);
    grouped.set(area.zone, list);
  }

  return (
    <PublicShell>
      <section className="bg-gradient-to-br from-[#2B33BA] to-[#3B43DC] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Hyderabad Areas We Serve
          </h1>
          <p className="mt-3 text-indigo-100 max-w-2xl">
            Local travel proximity matters for consistent home tuition. Explore
            active {BRAND.name} zones across Hyderabad or book online 1-on-1
            sessions anywhere in the city.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {Array.from(grouped.entries()).map(([zone, zoneAreas]) => (
          <div key={zone}>
            <h2 className="text-xl font-extrabold text-[#171B36] mb-4 pb-2 border-b border-slate-200">
              {zone}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {zoneAreas.map((area) => (
                <Link
                  key={area.slug}
                  href={`/areas/hyderabad/${area.slug}`}
                  className="group card-interactive rounded-2xl border border-slate-200 bg-white p-5 hover:border-[#3B43DC]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-extrabold text-base text-[#171B36] group-hover:text-[#3B43DC] transition-colors">
                        Home Tuition in {area.locality}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Pincodes: {area.pincodes.join(", ") || "Hyderabad"}
                      </p>
                    </div>
                    <MapPin className="w-5 h-5 text-[#FF6B1A] shrink-0 transition-transform duration-200 group-hover:scale-110" />
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#FF6B1A]">
                    Explore tutors in {area.locality}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>
    </PublicShell>
  );
}
