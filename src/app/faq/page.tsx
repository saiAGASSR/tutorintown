import type { Metadata } from "next";
import { PublicShell } from "@/components/PublicShell";
import { FaqAccordion } from "@/components/FaqAccordion";
import { BRAND } from "@/lib/constants";
import { getPublicHomeData } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: `Answers to common parent and tutor questions on verification, free demo sessions, privacy, and fees at ${BRAND.name}.`,
  alternates: { canonical: "/faq" },
};

export default async function FaqPage() {
  const { faqs } = await getPublicHomeData();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <section className="bg-gradient-to-br from-[#2B33BA] to-[#3B43DC] text-white py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 text-indigo-100">
            Clear rules for parents, students, and verified tutors.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <FaqAccordion items={faqs} />
      </section>
    </PublicShell>
  );
}
