import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { TutorRegistrationWizard } from "@/components/TutorRegistrationWizard";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Become a Tutor — Register & Verify",
  description: `Apply to teach 1-on-1 home and online tuitions in Hyderabad with ${BRAND.name}. Private document verification and curated student matching.`,
  alternates: { canonical: "/become-a-tutor" },
};

export default function BecomeATutorPage() {
  return (
    <PublicShell>
      <section className="bg-gradient-to-br from-[#2B33BA] to-[#3B43DC] text-white py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Join {BRAND.name} as a Verified Tutor
          </h1>
          <p className="mt-2 text-sm sm:text-base text-indigo-100">
            Free registration • Curated student leads • Identity docs strictly admin-only
          </p>
        </div>
      </section>

      <section className="py-10 px-4 sm:px-6 bg-slate-50 min-h-[60vh]">
        <TutorRegistrationWizard />
      </section>
    </PublicShell>
  );
}
