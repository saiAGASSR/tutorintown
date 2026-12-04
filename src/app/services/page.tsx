import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap, Home, Laptop } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ACADEMIC_BOARDS, BRAND, CLASS_GRADES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Tuition Services — Home, Tutor-Home & Online",
  description: `Explore 1-on-1 home tuition, tutor-home coaching, live online tutoring, and board/competitive exam preparation across Hyderabad with ${BRAND.name}.`,
  alternates: { canonical: "/services" },
};

const MODES = [
  {
    icon: Home,
    badge: "Most Popular",
    title: "Student-Home Tuition",
    summary:
      "A verified tutor visits your residence in Hyderabad on days and time slots chosen by your family.",
    points: [
      "Zero commute fatigue for school students",
      "1-on-1 attention tailored to daily homework and school tests",
      "Local tutors matched by travel radius and board expertise",
    ],
  },
  {
    icon: GraduationCap,
    badge: "Nearby Study Space",
    title: "Tutor-Home Tuition",
    summary:
      "Focused 1-on-1 or tiny-group sessions hosted at a verified educator's quiet home study setup.",
    points: [
      "Budget-friendly monthly fees with strong accountability",
      "Distraction-free academic study desk environment",
      "Ideal within 2–4 km of Kondapur, Miyapur, and Kukatpally",
    ],
  },
  {
    icon: Laptop,
    badge: "Flexible Timing",
    title: "Online 1-on-1 Live",
    summary:
      "Live interactive digital whiteboard sessions connecting students with subject specialists regardless of traffic.",
    points: [
      "Access senior IB, IGCSE, and JEE/NEET mentors citywide",
      "Recorded notes & flexible rescheduling around exams",
      "Great for hybrid weekly revision + weekend deep dives",
    ],
  },
  {
    icon: BookOpen,
    badge: "Goal-Oriented",
    title: "Board & Competitive Exam Prep",
    summary:
      "Targeted syllabus sprints, sample paper analysis, and concept repair for Classes 9–12 and entrance tracks.",
    points: [
      "CBSE, ICSE, IB, IGCSE, and Telangana Intermediate",
      "Olympiad, IIT-JEE Foundation, and NEET Biology/Chemistry",
      "Bi-weekly progress checks with counselor follow-up",
    ],
  },
];

export default function ServicesPage() {
  return (
    <PublicShell>
      <section className="bg-gradient-to-br from-[#2B33BA] to-[#3B43DC] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Tuition Services &amp; Learning Modes
          </h1>
          <p className="mt-3 text-indigo-100 max-w-2xl">
            Whether your child thrives best at home, at a nearby tutor&apos;s
            place, or online, {BRAND.name} curates verified educators around
            your exact syllabus and schedule.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {MODES.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.title}
              className="group card-interactive rounded-2xl border border-slate-200 hover:border-orange-300 bg-white p-7 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF4E8] text-[#FF6B1A] flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold bg-indigo-50 text-[#3B43DC] px-3 py-1 rounded-full">
                    {m.badge}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-[#171B36] mb-2">
                  {m.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {m.summary}
                </p>
                <ul className="space-y-2 text-sm text-slate-700">
                  {m.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/find-a-tutor"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6B1A] hover:underline"
              >
                Request this mode{" "}
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          );
        })}
      </section>

      <section className="bg-[#FFF4E8] py-12 border-t border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl p-6 border border-orange-100">
            <h3 className="text-lg font-extrabold text-[#171B36] mb-3">
              Supported Classes &amp; Levels
            </h3>
            <div className="flex flex-wrap gap-2">
              {CLASS_GRADES.map((g) => (
                <span
                  key={g}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-100 text-slate-700"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-orange-100">
            <h3 className="text-lg font-extrabold text-[#171B36] mb-3">
              Supported Boards &amp; Tracks
            </h3>
            <div className="flex flex-wrap gap-2">
              {ACADEMIC_BOARDS.map((b) => (
                <span
                  key={b}
                  className="text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-50 text-[#3B43DC]"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
