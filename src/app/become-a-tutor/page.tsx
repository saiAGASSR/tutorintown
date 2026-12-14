import type { Metadata } from "next";
import { LearningBanner } from "@/components/LearningBanner";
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
      <LearningBanner compact character="teacher">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-balance tracking-tight">
          Teach with {BRAND.name}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-indigo-50 text-pretty">
          Register for free and connect with students in Hyderabad.
        </p>
      </LearningBanner>

      <section className="pt-6 pb-12 sm:pt-9 px-4 sm:px-6 bg-slate-50 min-h-[60vh]">
        <TutorRegistrationWizard />
      </section>
    </PublicShell>
  );
}
