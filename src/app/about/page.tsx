import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Lock, ShieldCheck, Users } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: `About ${BRAND.name}`,
  description: `Learn how ${BRAND.name} connects Hyderabad families and verified tutors through a privacy-first, consultancy-led matching process.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <PublicShell>
      <section className="bg-gradient-to-br from-[#2B33BA] to-[#3B43DC] text-white py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            About {BRAND.name}
          </h1>
          <p className="mt-3 text-indigo-100 max-w-2xl">
            We believe finding a trustworthy home or online tutor should feel
            personal, structured, and completely private—not like posting your
            phone number on a crowded classifieds board.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="group card-interactive rounded-2xl border border-slate-200 hover:border-orange-300 p-6 bg-white">
            <ShieldCheck className="w-8 h-8 text-[#FF6B1A] mb-3 transition-transform duration-300 group-hover:scale-110" />
            <h2 className="font-extrabold text-lg text-[#171B36] mb-2">
              Manual Verification
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every tutor profile undergoes identity and degree verification by
              our staff before they can be shortlisted for families.
            </p>
          </div>
          <div className="group card-interactive rounded-2xl border border-slate-200 hover:border-indigo-300 p-6 bg-white">
            <Lock className="w-8 h-8 text-[#3B43DC] mb-3 transition-transform duration-300 group-hover:scale-110" />
            <h2 className="font-extrabold text-lg text-[#171B36] mb-2">
              Privacy-Protected Leads
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Parent phone numbers, home addresses, and tutor documents are
              never exposed on public pages.
            </p>
          </div>
          <div className="group card-interactive rounded-2xl border border-slate-200 hover:border-emerald-300 p-6 bg-white">
            <Users className="w-8 h-8 text-emerald-600 mb-3 transition-transform duration-300 group-hover:scale-110" />
            <h2 className="font-extrabold text-lg text-[#171B36] mb-2">
              Consultancy Follow-Up
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our counselors match, arrange free demos, monitor satisfaction, and
              provide a 7-day replacement guarantee.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#FFF4E8] p-8 border border-orange-100 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-xl font-extrabold text-[#171B36]">
              Ready to get started in Hyderabad?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Submit your requirement or apply to join our verified tutor panel.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/find-a-tutor"
              className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] text-white px-5 py-3 text-sm font-bold transition"
            >
              Find a Tutor <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/become-a-tutor"
              className="inline-flex items-center gap-2 rounded-xl bg-[#3B43DC] hover:bg-[#282FA8] text-white px-5 py-3 text-sm font-bold transition"
            >
              Become a Tutor <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
