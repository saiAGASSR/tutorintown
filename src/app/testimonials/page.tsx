import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { LearningBanner } from "@/components/LearningBanner";
import { PublicShell } from "@/components/PublicShell";
import { BRAND } from "@/lib/constants";
import { getPublicHomeData } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Parent & Tutor Testimonials",
  description: `Verified reviews from parents and educators across Hyderabad using ${BRAND.name}.`,
  alternates: { canonical: "/testimonials" },
};

export default async function TestimonialsPage() {
  const { reviews } = await getPublicHomeData();

  return (
    <PublicShell>
      <LearningBanner character="student">
        <h1 className="text-3xl sm:text-4xl font-extrabold">
          Parent &amp; Student Reviews
        </h1>
        <p className="mt-2 text-indigo-100 max-w-2xl">
          Feedback verified after confirmed tutor placements in Hyderabad.
        </p>
      </LearningBanner>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        {!reviews.length && <p className="md:col-span-3 text-center text-slate-600">There are no published reviews yet.</p>}
        {reviews.map((r) => (
          <div
            key={r.id}
            className="group card-interactive rounded-2xl border border-slate-200 hover:border-orange-300 bg-white p-6 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-1 text-[#FF6B1A] mb-3 transition-transform duration-300 origin-left group-hover:scale-105">
                {Array.from({ length: r.rating }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                &ldquo;{r.quote}&rdquo;
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100">
              <p className="font-bold text-sm text-[#171B36]">{r.authorName}</p>
              <p className="text-xs text-slate-500">
                {r.authorRole} • {r.locality}
              </p>
            </div>
          </div>
        ))}
      </section>

      <div className="pb-16 text-center">
        <Link
          href="/find-a-tutor"
          className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] text-white px-6 py-3.5 text-sm font-bold transition"
        >
          Find Your Verified Tutor <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </PublicShell>
  );
}
