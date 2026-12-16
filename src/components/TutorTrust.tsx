import Link from "next/link";
import { BadgeCheck, IndianRupee, House } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { BRAND } from "@/lib/constants";

async function publishedTutors() {
  // Registration consent alone does not permit publication.
  const references = process.env.PUBLIC_TUTOR_REFERENCES?.split(",").map(v => v.trim()).filter(Boolean);
  if (!references?.length) return [];
  try {
    return await prisma.tutorProfile.findMany({
      where: {
        referenceCode: { in: references },
        status: { in: ["APPROVED", "ACTIVE"] },
        otpVerifiedAt: { not: null },
        consentAccepted: true,
        AND: [
          { documents: { some: { docType: "GOVT_ID", reviewStatus: "VERIFIED" } } },
          { documents: { some: { docType: "QUALIFICATION_CERT", reviewStatus: "VERIFIED" } } },
          { documents: { none: { docType: { in: ["GOVT_ID", "QUALIFICATION_CERT"] }, reviewStatus: { not: "VERIFIED" } } } },
        ],
      },
      select: {
        fullName: true, subjects: true, highestQualification: true, totalExpYears: true,
        expectedFeeMin: true, expectedFeeMax: true, feeUnit: true,
      },
      orderBy: { fullName: "asc" },
      take: 3,
    });
  } catch {
    console.error("Could not load published tutor profiles.");
    return [];
  }
}

function feeLabel(min: number | null, max: number | null, unit: string) {
  const basis = unit === "HOURLY" ? "hour" : "month";
  if (!min || min < 0 || (max !== null && max < min)) return "Ask for a tuition quote";
  const start = "₹" + min.toLocaleString("en-IN");
  if (max === null) return `From ${start} per ${basis}`;
  return `${start}${max > min ? "–₹" + max.toLocaleString("en-IN") : ""} per ${basis}`;
}

export async function TutorTrust() {
  const tutors = await publishedTutors();
  return (
    <section aria-labelledby="tutor-trust" className="bg-indigo-50/60 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 id="tutor-trust" className="text-3xl font-extrabold tracking-tight text-brand-ink">Before a tutor visits your home</h2>
        <div className="mt-7 grid gap-7 md:grid-cols-3 text-sm leading-relaxed text-slate-700">
          <div>
            <BadgeCheck className="mb-2 text-brand-indigo" />
            <h3 className="text-lg font-bold text-brand-ink">What we check</h3>
            Tutors verify their phone number. Our team reviews government ID and qualification documents, plus experience certificates when provided.
          </div>
          <div>
            <IndianRupee className="mb-2 text-brand-indigo" />
            <h3 className="text-lg font-bold text-brand-ink">₹0 to get started</h3>
            The request, shortlist and demo are free. Ask for the hourly or monthly rate, lesson count and any one-time fees in writing before you pay.
          </div>
          <div>
            <House className="mb-2 text-brand-indigo" />
            <h3 className="text-lg font-bold text-brand-ink">Know who to expect</h3>
            Confirm the tutor’s name, photo and visit time with your counselor. If the match feels wrong, request a replacement within {BRAND.replacementDays} days of starting classes.{" "}
            <Link className="text-brand-indigo font-semibold underline" href="/legal/refund-replacement-policy">Read the refund policy</Link>
          </div>
        </div>
        {tutors.length > 0 && (
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {tutors.map((tutor,index) => {
              const [first, ...rest] = tutor.fullName.trim().split(/\s+/);
              return (
                <article key={index} className="rounded-2xl bg-white p-5 shadow-sm break-words">
                  <h3 className="font-bold text-lg text-brand-ink">{first}{rest.length ? " " + rest.at(-1)?.[0] + "." : ""}</h3>
                  <p className="text-sm text-slate-700">{tutor.highestQualification} · {tutor.totalExpYears} years of experience</p>
                  <p className="my-2">{tutor.subjects.join(", ")}</p>
                  <p className="font-bold text-brand-indigo">{feeLabel(tutor.expectedFeeMin, tutor.expectedFeeMax, tutor.feeUnit)}</p>
                </article>
              );
            })}
          </div>
        )}
        <p className="mt-7 text-sm text-slate-700">
          {!tutors.length && "No tutor profiles are currently published. "}
          <Link href="/find-a-tutor" className="font-bold text-brand-indigo underline">Request a private shortlist and fee quote</Link>
        </p>
      </div>
    </section>
  );
}
