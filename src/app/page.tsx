import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  GraduationCap,
  Home,
  Laptop,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { HeroVisual } from "@/components/HeroVisual";
import { FaqAccordion } from "@/components/FaqAccordion";
import {
  ACADEMIC_BOARDS,
  BRAND,
  SUBJECT_SEO_PAGES,
  buildWhatsAppUrl,
} from "@/lib/constants";
import { getPublicHomeData } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { areas, reviews, faqs } = await getPublicHomeData();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: BRAND.name,
    url: BRAND.siteUrl,
    telephone: BRAND.phone,
    email: BRAND.email,
    areaServed: {
      "@type": "City",
      name: "Hyderabad",
    },
    description:
      "Consultancy-led home tuition, tutor-home, and online 1-on-1 tutoring platform in Hyderabad.",
  };

  const benefits = [
    {
      icon: UserCheck,
      title: "Individual Attention",
      text: "Focused 1-on-1 pacing matched to your child's school board, current comfort level, and exam goals.",
    },
    {
      icon: CalendarClock,
      title: "Flexible Scheduling",
      text: "Pick weekday evenings, mornings, or weekends across student-home, tutor-home, or live online modes.",
    },
    {
      icon: ShieldCheck,
      title: "Verified Tutors",
      text: "Every tutor's ID, qualification, and teaching experience is manually reviewed by our staff before matching.",
    },
    {
      icon: TrendingUp,
      title: "Better Results & Care",
      text: "Counselor follow-ups after classes start, plus a 7-day tutor replacement guarantee if needed.",
    },
  ];

  const howItWorks = [
    {
      step: "01",
      title: "Tell Us Your Requirement",
      text: "Complete our 4-step mobile form with class, board, subjects, locality, and preferred timing in under 5 minutes.",
    },
    {
      step: "02",
      title: "We Match Verified Tutors",
      text: "Our Hyderabad counselors score and shortlist ID-checked tutors matching your exact syllabus and travel radius.",
    },
    {
      step: "03",
      title: "Attend a Free Demo",
      text: "Evaluate the shortlisted tutor in a trial session before confirming monthly schedule and fees.",
    },
    {
      step: "04",
      title: "Start Learning Safely",
      text: "Begin classes with ongoing counselor check-ins and our 7-day tutor replacement safeguard.",
    },
  ];

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* HERO SECTION (Indigo curved split inspired by reference UI) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#2B33BA] via-[#3B43DC] to-[#4F57EA] text-white">
        {/* Decorative subtle arcs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 -top-32 w-[520px] h-[520px] rounded-full bg-white/5"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 w-[640px] h-[640px] translate-x-1/3 translate-y-1/3 rounded-full bg-white/5"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-1.5 text-xs sm:text-sm font-semibold text-indigo-50">
              <Sparkles className="w-4 h-4 text-[#FF9D66]" />
              Hyderabad&apos;s Privacy-First Tuition Consultancy
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold leading-[1.12] tracking-tight">
              Find the Right Tutor for Your Child — Home &amp; Online
            </h1>

            <p className="text-base sm:text-lg text-indigo-100 max-w-2xl leading-relaxed">
              Skip random cold calls. Share your child&apos;s class, board, and
              locality once, and {BRAND.name} matches you with background-verified
              tutors across Hyderabad within 24 hours.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <Link
                href="/find-a-tutor"
                className="group btn-smooth inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] text-white px-7 py-4 text-base font-bold shadow-lg shadow-orange-950/20 hover:shadow-xl"
              >
                Find a Tutor
                <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/become-a-tutor"
                className="group btn-smooth inline-flex items-center justify-center gap-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/35 text-white px-7 py-4 text-base font-bold"
              >
                Become a Tutor
                <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-indigo-100 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#FF9D66]" />
                Free parent requirement posting
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#FF9D66]" />
                1 free demo session
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-[#FF9D66]" />
                Contacts never public
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-center lg:justify-between gap-4 text-sm font-bold text-[#171B36]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#FF6B1A]" />
            Verified Tutors (ID &amp; Degree Checked)
          </div>
          <span className="hidden md:inline text-slate-300">|</span>
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#3B43DC]" />
            Local Hyderabad Matching
          </div>
          <span className="hidden md:inline text-slate-300">|</span>
          <div className="flex items-center gap-2">
            <Laptop className="w-5 h-5 text-[#FF6B1A]" />
            Home, Tutor-Home &amp; Online
          </div>
          <span className="hidden md:inline text-slate-300">|</span>
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-emerald-600" />
            Protected Parent &amp; Tutor Privacy
          </div>
        </div>
      </section>

      {/* WARM CREAM BENEFITS SECTION (mirrors reference UI bottom cards) */}
      <section className="bg-[#FFF4E8] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#B44A0B] tracking-tight">
              Personalized Learning Benefits with {BRAND.name}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600">
              Built for parents who want reliable, verified home tuition without
              sharing their phone number on public directories.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="group card-interactive bg-white rounded-2xl p-6 shadow-sm border border-orange-100/80 hover:border-orange-300"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#FF6B1A] text-white flex items-center justify-center mb-5 shadow-sm transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#171B36] mb-2 transition-colors duration-200 group-hover:text-[#FF6B1A]">
                    {b.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{b.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#3B43DC]">
                Consultancy-Led Process
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171B36] mt-1">
                How {BRAND.name} Matches Your Child
              </h2>
            </div>
            <Link
              href="/find-a-tutor"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF6B1A] hover:text-[#E55A0E]"
            >
              Start your 4-step requirement
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map((item) => (
              <div
                key={item.step}
                className="group card-interactive relative rounded-2xl border border-slate-200 p-6 bg-slate-50/50 hover:bg-white hover:border-indigo-300"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#3B43DC] text-white text-sm font-extrabold mb-4 transition-all duration-300 ease-out group-hover:scale-110 group-hover:bg-[#FF6B1A]">
                  {item.step}
                </span>
                <h3 className="text-base font-extrabold text-[#171B36] mb-2 transition-colors duration-200 group-hover:text-[#3B43DC]">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="py-16 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171B36]">
              Flexible Tuition Modes for Every Family
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Covering {ACADEMIC_BOARDS.slice(0, 5).join(", ")}, and Competitive Foundations from Nursery to Class 12.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Home,
                title: "Student-Home Tuition",
                desc: "Verified local tutors visit your home across Hyderabad on your preferred weekly schedule.",
              },
              {
                icon: GraduationCap,
                title: "Tutor-Home Tuition",
                desc: "Quiet 1-on-1 or tiny-batch sessions at a vetted educator's nearby study location.",
              },
              {
                icon: Laptop,
                title: "Online 1-on-1 Live",
                desc: "Interactive digital whiteboard mentoring with top specialists regardless of travel distance.",
              },
              {
                icon: BookOpen,
                title: "Board & Exam Prep",
                desc: "Structured syllabus completion, past-paper drills, and doubt clearing for Boards, JEE & NEET.",
              },
            ].map((srv) => {
              const Icon = srv.icon;
              return (
                <div
                  key={srv.title}
                  className="group card-interactive rounded-2xl bg-white p-6 border border-slate-200 hover:border-indigo-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-indigo-50 text-[#3B43DC] flex items-center justify-center mb-4 transition-all duration-300 ease-out group-hover:scale-110 group-hover:bg-[#3B43DC] group-hover:text-white">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-extrabold text-[#171B36] mb-2">
                      {srv.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {srv.desc}
                    </p>
                  </div>
                  <Link
                    href="/services"
                    className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#3B43DC] group-hover:text-[#FF6B1A] transition-colors"
                  >
                    Explore mode{" "}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HYDERABAD AREAS & SUBJECTS SEO GRID */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#FF6B1A]">
              Hyderabad-First Local Network
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171B36] mt-1 mb-3">
              Hyderabad Areas We Serve
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Select your locality to inspect available boards, subjects, and
              typical tutor reachability before posting your requirement.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {areas.slice(0, 12).map((area) => (
                <Link
                  key={area.slug}
                  href={`/areas/hyderabad/${area.slug}`}
                  className="group card-interactive-sm rounded-xl border border-slate-200 bg-white hover:border-[#3B43DC] hover:bg-indigo-50/40 px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#171B36] group-hover:text-[#3B43DC] transition-colors">
                      {area.locality}
                    </span>
                    <MapPin className="w-4 h-4 text-[#FF6B1A] shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-translate-y-0.5" />
                  </div>
                  <span className="block text-[11px] text-slate-500 mt-0.5">
                    {area.zone}
                  </span>
                </Link>
              ))}
            </div>
            <Link
              href="/areas"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#3B43DC] hover:underline"
            >
              View all Hyderabad service areas <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#3B43DC]">
              Subject Specialists
            </span>
            <h2 className="text-2xl font-extrabold text-[#171B36] mt-1 mb-3">
              Popular Subjects
            </h2>
            <p className="text-sm text-slate-600 mb-5">
              Verified educators across CBSE, ICSE, IB, IGCSE, and Telangana State SSC.
            </p>
            <div className="space-y-2.5">
              {SUBJECT_SEO_PAGES.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/tutors/${sub.slug}`}
                  className="card-interactive-sm flex items-center justify-between rounded-xl border border-slate-200 bg-white hover:border-[#FF6B1A] px-4 py-3 group"
                >
                  <div>
                    <span className="font-bold text-sm text-[#171B36] group-hover:text-[#FF6B1A] transition-colors">
                      {sub.subject} Tutors in Hyderabad
                    </span>
                    <span className="block text-xs text-slate-500">
                      Nursery to Class 12 &amp; Competitive Prep
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#FF6B1A] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 bg-[#FFF4E8]/70 border-y border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171B36]">
                Trusted by Hyderabad Parents
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Verified feedback moderated by our consultancy team.
              </p>
            </div>
            <Link
              href="/testimonials"
              className="text-sm font-bold text-[#FF6B1A] hover:underline"
            >
              Read all reviews →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((r) => (
              <div
                key={r.id}
                className="group card-interactive bg-white rounded-2xl p-6 border border-orange-100 hover:border-orange-300 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#FF6B1A] mb-3 transition-transform duration-300 origin-left group-hover:scale-105">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    &ldquo;{r.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <p className="font-bold text-sm text-[#171B36]">
                    {r.authorName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {r.authorRole} • {r.locality}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQS */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171B36]">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Everything parents and tutors ask before getting started.
            </p>
          </div>
          <FaqAccordion items={faqs.slice(0, 6)} />
          <div className="text-center mt-6">
            <Link
              href="/faq"
              className="inline-flex items-center gap-1 text-sm font-bold text-[#3B43DC] hover:underline"
            >
              View all FAQs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FINAL CALL / WHATSAPP BANNER */}
      <section className="bg-[#3B43DC] text-white py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            Ready to Find a Verified Tutor in Hyderabad?
          </h2>
          <p className="mt-2.5 text-indigo-100 text-sm sm:text-base max-w-2xl mx-auto">
            Post your tuition requirement online in under 5 minutes or speak
            directly with a {BRAND.name} counselor.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/find-a-tutor"
              className="group btn-smooth inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] text-white px-7 py-3.5 text-sm sm:text-base font-bold shadow-lg"
            >
              Post Requirement Now
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <a
              href={buildWhatsAppUrl(
                `Hi ${BRAND.name}, I'd like to discuss a tutor requirement in Hyderabad.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-smooth inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white px-6 py-3.5 text-sm sm:text-base font-bold shadow-md"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Counselor
            </a>
            <a
              href={`tel:${BRAND.phone.replace(/\s+/g, "")}`}
              className="btn-smooth inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 text-white px-6 py-3.5 text-sm sm:text-base font-bold"
            >
              <Phone className="w-4 h-4" />
              {BRAND.phone}
            </a>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
