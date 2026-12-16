import Link from "next/link";
import { CalendarCheck, GraduationCap } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/prisma";
import { parentId, sharedMatch, verifiedPhoto } from "@/lib/parent";
import { Login } from "./Login";
import { confirmVisit, logout, requestReplacement } from "./actions";

export const metadata = { title: "Parent dashboard", robots: { index: false, follow: false } };
const button = "inline-flex justify-center rounded-full bg-brand-indigo px-5 py-3 text-sm font-bold text-white hover:bg-brand-indigo-dark";
const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
const stages = {
  NEW: "Request received", CONTACTED: "Counselor contacted you", VERIFIED: "Finding tutors",
  TUTORS_SHORTLISTED: "Shortlisting tutors", PARENT_REVIEWING: "Ready for your review",
  TUTOR_CONFIRMED: "Tutor confirmed", CLASSES_STARTED: "Classes started", COMPLETED: "Completed", LOST: "Closed",
};

export default async function ParentPage({searchParams}: {searchParams: Promise<Record<string,string>>}) {
  const query = await searchParams;
  const owner = await parentId();
  const requests = owner ? await prisma.tuitionRequirement.findMany({
    where: { parentId: owner }, orderBy: { createdAt: "desc" },
    select: {
      referenceCode: true, classGrade: true, subjects: true, status: true,
      matches: { where: sharedMatch, select: {
        id: true, demoAt: true, parentQuote: true, confirmedAt: true, updatedAt: true, sharePhoto: true,
        tutor: { select: {
          fullName: true, highestQualification: true, subjects: true,
          documents: { where: verifiedPhoto, take: 1, select: { docType: true } },
        } },
      } },
      placements: { select: { id: true, agreedMonthlyFee: true, status: true } },
    },
  }) : [];
  return <PublicShell>
    <div className="bg-gradient-to-b from-indigo-50 to-white min-h-[65vh] px-4 py-10 text-brand-ink">
      {!owner ? <Login empty={query.verified === "1"} /> : (
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-3xl font-extrabold">My tutor requests</h1>
            <form action={logout}><button className="text-sm font-bold text-brand-indigo whitespace-nowrap py-3">Sign out</button></form>
          </div>
          {query.changed && <p role="alert">These details changed. Review the current information below.</p>}
          {query.reason && <p role="alert">Enter a short reason for the replacement.</p>}
          {!requests.length && <p>You have no tutor requests yet.</p>}
          {requests.map(r => <article key={r.referenceCode} className="rounded-3xl bg-white border border-indigo-100 shadow-sm p-5 sm:p-7 space-y-4 break-words">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <span className="text-xs font-bold tracking-wide text-slate-500">{r.referenceCode}</span>
              <span className="bg-indigo-50 text-brand-indigo text-sm rounded-full px-3 py-1 font-semibold">{stages[r.status]}</span>
            </div>
            <h2 className="text-xl font-extrabold">{r.classGrade} · {r.subjects.join(", ")}</h2>
            {!r.matches.length && <p className="text-slate-600">No tutor has been shared for this request. Contact your counselor with the reference above for an update.</p>}
            {r.matches.map(m => <section key={m.id} className="bg-slate-50 rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-3">
                {m.sharePhoto && m.tutor.documents.length > 0 ?
                  <img src={`/parent/photo/${m.id}`} alt={m.tutor.fullName} className="size-16 rounded-full object-cover" /> :
                  <GraduationCap className="size-9 shrink-0 text-brand-indigo" />}
                <div className="min-w-0"><h3 className="font-bold">{m.tutor.fullName}</h3>
                  <p className="text-sm">{m.tutor.highestQualification} · {m.tutor.subjects.join(", ")}</p>
                  <p className="text-xs font-bold text-emerald-700">ID and qualification checked</p>
                </div>
              </div>
              {m.parentQuote && <div><h4 className="font-bold text-sm">Written quote</h4><p className="whitespace-pre-wrap">{m.parentQuote}</p></div>}
              {m.demoAt && <p className="flex gap-2 items-center font-semibold"><CalendarCheck className="size-5 shrink-0"/>Demo · {date.format(m.demoAt)} IST</p>}
              {m.confirmedAt ? <p className="text-emerald-700 font-bold">Visit confirmed</p> :
                m.demoAt && m.demoAt > new Date() && m.parentQuote ?
                <form action={confirmVisit}>
                  <input type="hidden" name="match" value={m.id} />
                  <input type="hidden" name="version" value={m.updatedAt.toISOString()} />
                  <button className={button}>Confirm tutor and demo time</button>
                </form> : null}
            </section>)}
            {r.placements.map(p => <section key={p.id} className="border-t border-slate-200 pt-4 space-y-2">
              <h3 className="font-bold">₹{p.agreedMonthlyFee.toLocaleString("en-IN")} per month</h3>
              <p>{p.status === "REPLACEMENT_REQUESTED" ? "Replacement requested · Awaiting counselor review" : p.status.toLowerCase()}</p>
              {p.status === "ACTIVE" && <details><summary className="cursor-pointer font-bold text-brand-indigo py-2">Request a replacement</summary>
                <form action={requestReplacement} className="space-y-3">
                  <input type="hidden" name="placement" value={p.id}/>
                  <label className="block">What would you like to change?
                    <textarea name="reason" required maxLength={400} className="w-full rounded-xl border p-3 mt-2"/>
                  </label>
                  <Link href="/legal/refund-replacement-policy" className="block underline">Replacement and refund terms</Link>
                  <button className={button}>Send replacement request</button>
                </form></details>}
            </section>)}
          </article>)}
          <p className="text-sm">Confirm the visitor’s name and photo with your counselor before a home visit. If someone else arrives, pause the visit and <Link className="underline" href="/contact">contact our team</Link>.</p>
          <Link className={button} href="/find-a-tutor">Find another tutor</Link>
        </div>
      )}
    </div>
  </PublicShell>;
}
