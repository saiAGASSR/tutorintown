import type { Metadata } from "next";
import { Suspense } from "react";
import { LearningBanner } from "@/components/LearningBanner";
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
      <LearningBanner compact character="student">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-balance tracking-tight">
          Find a tutor in Hyderabad
        </h1>
        <p className="mt-2 text-sm sm:text-base text-indigo-50 text-pretty">
          Get a shortlist of verified tutors within 24 hours and try a free demo.
        </p>
      </LearningBanner>

      <section className="pt-6 pb-12 sm:pt-9 px-4 sm:px-6 bg-slate-50 min-h-[60vh]">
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
