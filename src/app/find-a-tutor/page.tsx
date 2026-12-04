import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/PublicShell";
import { ParentRequirementWizard } from "@/components/ParentRequirementWizard";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Find a Tutor — Post Tuition Requirement",
  description: `Post your home or online tuition requirement in Hyderabad in under 5 minutes. Verified tutor matching within 24 hours with ${BRAND.name}.`,
  alternates: { canonical: "/find-a-tutor" },
};

export default function FindATutorPage() {
  return (
    <PublicShell>
      <section className="bg-gradient-to-br from-[#2B33BA] to-[#3B43DC] text-white py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Find a Verified Tutor in Hyderabad
          </h1>
          <p className="mt-2 text-sm sm:text-base text-indigo-100">
            100% free parent enquiry • 1 free demo session • Shortlisted within 24 hours
          </p>
        </div>
      </section>

      <section className="py-10 px-4 sm:px-6 bg-slate-50 min-h-[60vh]">
        <Suspense
          fallback={
            <div className="max-w-3xl mx-auto rounded-3xl bg-white p-8 border border-slate-200 text-center text-sm text-slate-500">
              Loading requirement form...
            </div>
          }
        >
          <ParentRequirementWizard />
        </Suspense>
      </section>
    </PublicShell>
  );
}
