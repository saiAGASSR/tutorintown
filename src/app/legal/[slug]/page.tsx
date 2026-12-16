import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { BRAND } from "@/lib/constants";

const LEGAL_DOCS: Record<
  string,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  "privacy-policy": {
    title: "Privacy & Data Protection Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Contact & Residential Privacy",
        body: `${BRAND.name} collects parent and tutor contact details strictly for tuition matching, OTP verification, and service follow-up. Exact residential addresses, phone numbers, and student details are never published on public pages.`,
      },
      {
        heading: "2. Tutor Identity & Verification Documents",
        body: "Government ID proofs, qualification certificates, and experience documents uploaded during tutor registration are stored in private, access-controlled storage and viewed solely by authorized verification staff.",
      },
      {
        heading: "3. Consent, Retention & Data Deletion",
        body: `Marketing communications require explicit opt-in consent. Parents or tutors may request data correction or deletion by contacting ${BRAND.email || BRAND.phone}, subject to statutory and active-placement record obligations.`,
      },
    ],
  },
  terms: {
    title: "Terms of Use",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Consultancy-Led Platform",
        body: `${BRAND.name} operates as an active tuition consultancy connecting families in Hyderabad and online learners with verified tutors. Submissions must be accurate and verified via mobile OTP.`,
      },
      {
        heading: "2. Prohibited Misuse",
        body: "Automated scraping, fake lead submissions, impersonation, or bypassing verification checks are strictly prohibited and may result in permanent suspension.",
      },
    ],
  },
  "parent-terms": {
    title: "Parent & Student Terms",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Free Enquiry & Demo Session",
        body: "Submitting a tuition requirement and reviewing shortlisted tutor profiles is free for parents. One trial/demo session is coordinated before regular schedule confirmation.",
      },
      {
        heading: "2. Safe & Respectful Learning Environment",
        body: "Parents agree to provide accurate locality, schedule, and student learning goals, and ensure a respectful environment for home or online sessions.",
      },
    ],
  },
  "tutor-terms": {
    title: "Tutor Verification & Fee Terms",
    updated: "December 2026",
    sections: [
      {
        heading: "1. Verification Accuracy",
        body: "Tutors must provide authentic identity, academic, and teaching experience credentials. Misrepresentation leads to immediate removal.",
      },
      {
        heading: "2. Consultancy Placement Terms",
        body: "Tutor registration is free. Applicable consultancy placement fee or first-month commission terms are transparently agreed with the counselor prior to confirming any placement.",
      },
    ],
  },
  "refund-replacement-policy": {
    title: "7-Day Replacement & Refund Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "1. 7-Day Tutor Replacement Guarantee",
        body: `If a parent is not satisfied with a matched tutor within ${BRAND.replacementDays} days of starting classes, ${BRAND.name} will prioritize rematching a suitable verified tutor without a new enquiry charge.`,
      },
      {
        heading: "2. Fee & Refund Clarity",
        body: process.env.APPROVED_REFUND_TERMS?.trim() || "The seven-day offer covers finding another tutor. It does not guarantee a cash refund. There is no published fixed refund amount or payment deadline. Before paying, ask your counselor to confirm in writing how much you would receive, how completed lessons affect the amount and when and how it would be paid. For an existing placement, contact us with your reference number.",
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = LEGAL_DOCS[slug];
  if (!doc) return { title: "Policy Not Found" };
  return {
    title: doc.title,
    alternates: { canonical: `/legal/${slug}` },
  };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = LEGAL_DOCS[slug];
  if (!doc) notFound();

  return (
    <PublicShell>
      <section className="bg-gradient-to-br from-[#2B33BA] to-[#3B43DC] text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold">{doc.title}</h1>
          <p className="mt-2 text-sm text-indigo-100">Last updated: {doc.updated}</p>
        </div>
      </section>

      <section className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {doc.sections.map((sec) => (
          <div
            key={sec.heading}
            data-reveal
            className="rounded-2xl border border-slate-200 bg-white p-6"
          >
            <h2 className="text-lg font-extrabold text-[#171B36] mb-2">
              {sec.heading}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{sec.body}</p>
          </div>
        ))}
      </section>
    </PublicShell>
  );
}
