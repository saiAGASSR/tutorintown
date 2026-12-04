import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ACADEMIC_BOARDS, BRAND, HYDERABAD_LOCALITIES, SUBJECT_OPTIONS } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function findArea(citySlug: string, slug: string) {
  try {
    const dbArea = await prisma.serviceArea.findUnique({
      where: { citySlug_slug: { citySlug, slug } },
    });
    if (dbArea) return dbArea;
  } catch {
    // Fallback below if DB is not active yet
  }
  if (citySlug === "hyderabad") {
    const local = HYDERABAD_LOCALITIES.find((a) => a.slug === slug);
    if (local) {
      return {
        city: "Hyderabad",
        citySlug: "hyderabad",
        zone: local.zone,
        locality: local.locality,
        slug: local.slug,
        pincodes: [...local.pincodes],
        seoTitle: `Home Tuition in ${local.locality}, Hyderabad | ${BRAND.name}`,
        seoDescription: `Find ID-verified home and online tutors in ${local.locality}, Hyderabad for CBSE, ICSE, IB, IGCSE, and Telangana SSC.`,
        highlights: [
          `Verified local tutors available around ${local.locality}`,
          "Student-home, tutor-home, and live online flexibility",
          "Free demo class coordination with 24h SLA",
        ],
      };
    }
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; slug: string }>;
}): Promise<Metadata> {
  const { city, slug } = await params;
  const area = await findArea(city, slug);
  if (!area) return { title: "Area Not Found" };

  return {
    title: area.seoTitle || `Home Tuition in ${area.locality}, ${area.city}`,
    description:
      area.seoDescription ||
      `Matched home and online tutors in ${area.locality}, ${area.city} across CBSE, ICSE, IB, IGCSE, and State boards.`,
    alternates: { canonical: `/areas/${city}/${slug}` },
  };
}

export default async function LocalityDetailPage({
  params,
}: {
  params: Promise<{ city: string; slug: string }>;
}) {
  const { city, slug } = await params;
  const area = await findArea(city, slug);
  if (!area) notFound();

  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: `${BRAND.name} — ${area.locality}`,
    areaServed: `${area.locality}, ${area.city}`,
    telephone: BRAND.phone,
    url: `${BRAND.siteUrl}/areas/${city}/${slug}`,
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />

      <section className="bg-gradient-to-br from-[#2B33BA] to-[#3B43DC] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full mb-4">
            <MapPin className="w-3.5 h-3.5 text-[#FF9D66]" />
            {area.zone} • {area.city}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Verified Home Tuition in {area.locality}, {area.city}
          </h1>
          <p className="mt-3 text-indigo-100 max-w-2xl leading-relaxed">
            Looking for a reliable 1-on-1 home or online tutor in{" "}
            {area.locality} ({area.pincodes.join(", ") || area.city})?{" "}
            {BRAND.name} manually vets tutor IDs and qualifications before
            shortlisting matches for your family.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/find-a-tutor?locality=${encodeURIComponent(area.locality)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] text-white px-6 py-3.5 text-sm font-bold shadow transition"
            >
              Find a Tutor in {area.locality}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/become-a-tutor"
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 text-white px-6 py-3.5 text-sm font-bold transition"
            >
              Teach in {area.locality}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 p-6 bg-white">
            <h2 className="text-xl font-extrabold text-[#171B36] mb-3">
              Why {area.locality} Parents Choose {BRAND.name}
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Local matching within {area.locality} and neighboring {area.zone}{" "}
                  corridors for punctual home visits.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Verified tutors across {ACADEMIC_BOARDS.slice(0, 5).join(", ")}.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  1 free demo session + 7-day tutor replacement policy if fit
                  isn&apos;t ideal.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#3B43DC] shrink-0 mt-0.5" />
                <span>
                  Residential addresses and phone numbers are never posted publicly.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 p-6 bg-white">
            <h2 className="text-lg font-extrabold text-[#171B36] mb-3">
              Subjects Available in {area.locality}
            </h2>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_OPTIONS.map((sub) => (
                <Link
                  key={sub}
                  href={`/find-a-tutor?locality=${encodeURIComponent(area.locality)}&subject=${encodeURIComponent(sub)}`}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-100 hover:bg-[#FFF4E8] hover:text-[#FF6B1A] text-slate-700 transition"
                >
                  {sub}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-[#FFF4E8] border border-orange-200/80 p-6">
            <h3 className="text-lg font-extrabold text-[#171B36] mb-2">
              Request Shortlisted Tutors in {area.locality}
            </h3>
            <p className="text-sm text-slate-600 mb-5">
              Share your child&apos;s class, board, and preferred evening or
              morning time slot. Our counselor responds within 24 hours.
            </p>
            <Link
              href={`/find-a-tutor?locality=${encodeURIComponent(area.locality)}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] text-white px-5 py-3.5 text-sm font-bold transition"
            >
              Start Requirement Form
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
