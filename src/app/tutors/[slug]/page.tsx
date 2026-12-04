import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import {
  ACADEMIC_BOARDS,
  BRAND,
  CLASS_GRADES,
  HYDERABAD_LOCALITIES,
  SUBJECT_SEO_PAGES,
} from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = SUBJECT_SEO_PAGES.find((p) => p.slug === slug);
  if (!page) return { title: "Subject Not Found" };

  return {
    title: page.headline,
    description: page.description,
    alternates: { canonical: `/tutors/${slug}` },
  };
}

export default async function SubjectSeoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = SUBJECT_SEO_PAGES.find((p) => p.slug === slug);
  if (!page) notFound();

  return (
    <PublicShell>
      <section className="bg-gradient-to-br from-[#2B33BA] to-[#3B43DC] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold">{page.headline}</h1>
          <p className="mt-3 text-indigo-100 max-w-2xl">{page.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/find-a-tutor?subject=${encodeURIComponent(page.subject)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] text-white px-6 py-3.5 text-sm font-bold shadow transition"
            >
              Find a {page.subject} Tutor
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/become-a-tutor"
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 text-white px-6 py-3.5 text-sm font-bold transition"
            >
              Join as {page.subject} Tutor
            </Link>
          </div>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="rounded-2xl border border-slate-200 p-6 bg-white">
          <h2 className="text-xl font-extrabold text-[#171B36] mb-3">
            Boards &amp; Grades Covered for {page.subject}
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 mb-5">
            {ACADEMIC_BOARDS.map((b) => (
              <li key={b} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                {b}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {CLASS_GRADES.map((g) => (
              <span
                key={g}
                className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700"
              >
                {g}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-6 bg-[#FFF4E8]">
          <h2 className="text-xl font-extrabold text-[#171B36] mb-3">
            Hyderabad Localities for {page.subject} Tuition
          </h2>
          <p className="text-sm text-slate-600 mb-4">
            Pick your neighborhood to start a matched enquiry with {BRAND.name}:
          </p>
          <div className="flex flex-wrap gap-2">
            {HYDERABAD_LOCALITIES.map((loc) => (
              <Link
                key={loc.slug}
                href={`/find-a-tutor?locality=${encodeURIComponent(
                  loc.locality
                )}&subject=${encodeURIComponent(page.subject)}`}
                className="text-xs font-bold px-3.5 py-2 rounded-xl bg-white border border-orange-200 hover:border-[#FF6B1A] text-[#171B36] transition"
              >
                {loc.locality}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
