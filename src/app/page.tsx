import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Calculator,
  CalendarClock,
  FlaskConical,
  GraduationCap,
  Home,
  Languages,
  Laptop,
  Lock,
  MapPin,
  MessageCircle,
  Microscope,
  PenLine,
  Phone,
  ShieldCheck,
  Star,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { LocalityDirectory } from "@/components/LocalityDirectory";
import { HighFive } from "@/components/HighFive";
import { Greeting } from "@/components/CharacterMotion";
import { PublicShell } from "@/components/PublicShell";
import { HeroVisual, PaperPlane } from "@/components/HeroVisual";
import { FaqAccordion } from "@/components/FaqAccordion";
import {
  ACADEMIC_BOARDS,
  BRAND,
  SUBJECT_SEO_PAGES,
  buildWhatsAppUrl,
} from "@/lib/constants";
import { getPublicHomeData } from "@/lib/public-data";

export const dynamic = "force-dynamic";

const subjectIcons: Record<string, typeof BookOpen> = {
  Mathematics: Calculator,
  Science: Microscope,
  Physics: Atom,
  Chemistry: FlaskConical,
  English: BookOpen,
  Telugu: Languages,
  Hindi: PenLine,
};

const processPath = "M45 42 C147 -2 249 86 351 42 S555 3 657 42 S861 78 963 42 Q1065 6 1150 35";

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
      color: "bg-indigo-50 text-brand-indigo",
      title: "Individual attention",
      text: "Lessons follow your child’s school syllabus and move at their pace.",
    },
    {
      icon: CalendarClock,
      color: "bg-orange-50 text-orange-700",
      title: "Flexible schedules",
      text: "Choose mornings, after-school sessions or weekends to fit your family’s routine.",
    },
    {
      icon: ShieldCheck,
      color: "bg-emerald-50 text-emerald-700",
      title: "Verified tutors",
      text: "Our team checks each tutor’s ID, qualifications and teaching experience.",
    },
    {
      icon: TrendingUp,
      color: "bg-purple-50 text-purple-700",
      title: "Ongoing support",
      text: "A counselor checks in after classes begin. If the fit feels off, request a new tutor within 7 days.",
    },
  ];

  const howItWorks = [
    {
      step: "01",
      title: "Share your goals",
      text: "Tell us the class, school board, subjects and times that work for your child.",
    },
    {
      step: "02",
      title: "Get a shortlist",
      text: "A local counselor finds verified tutors who cover your syllabus and can teach in your area or online.",
    },
    {
      step: "03",
      title: "Try a free lesson",
      text: "Meet your tutor and see how your child responds to their teaching style.",
    },
    {
      step: "04",
      title: "Start learning",
      text: "Agree on fees and a schedule, then start classes with support from your counselor.",
    },
  ];

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="home-hero relative overflow-clip text-white">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid items-center gap-11 md:grid-cols-[1.26fr_1fr] md:gap-5 lg:gap-10 pt-9 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
          <div className="hero-copy text-center md:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/25 px-3.5 py-1.5 text-xs lg:text-sm font-semibold">
              <MapPin className="size-4 text-[#ffdb7d]" strokeWidth={2.5} />
              Home &amp; online tuition in Hyderabad
            </div>

            <h1 className="mt-5 lg:mt-6 font-extrabold tracking-[-0.032em] leading-[1.18]">
              Find the <span className="relative inline-block text-[#ffda78]">right tutor
                <svg aria-hidden="true" viewBox="0 0 240 16" preserveAspectRatio="none" className="absolute left-0 top-full w-full h-[0.18em] -mt-[0.025em]">
                  <path className="headline-stroke" pathLength="1" d="M4 12Q100 -4 236 8Q181 6 143 13" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </span><br /> for your child.
            </h1>

            <p className="mt-5 lg:mt-6 mx-auto md:mx-0 text-[15px] lg:text-lg text-indigo-50 max-w-[30em] leading-relaxed text-pretty">
              Tell us your child&apos;s class, subjects and locality. We&apos;ll match
              you with a verified tutor within <strong className="text-white">24 hours.</strong>
            </p>

            <div className="flex flex-wrap justify-center md:justify-start gap-2.5 lg:gap-4 mt-6 lg:mt-8 max-[355px]:text-[13px] text-sm lg:text-base font-bold">
              <Link
                href="/find-a-tutor"
                className="hero-action group btn-smooth inline-flex items-center justify-center gap-2 rounded-2xl bg-[#ffb354] hover:bg-[#ffca71] text-brand-ink px-4 lg:px-7 min-h-12 lg:min-h-14 shadow-lg shadow-indigo-950/20"
              >
                Find a Tutor
                <ArrowRight className="size-4 lg:size-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/become-a-tutor"
                className="btn-smooth inline-flex items-center justify-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/50 px-4 lg:px-6 min-h-12 lg:min-h-14"
              >
                <GraduationCap className="size-5 max-[365px]:hidden" />
                Become a Tutor
              </Link>
            </div>

            <p className="mt-4 lg:mt-5 flex items-center gap-1.5 justify-center md:justify-start text-xs lg:text-sm text-indigo-50">
              <Lock className="size-3.5" />
              Free enquiry · Your details stay private.
            </p>
          </div>

          <HeroVisual />
        </div>
        <svg className="absolute -bottom-px inset-x-0 w-full h-6 sm:h-10 pointer-events-none" viewBox="0 0 1440 52" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 32 Q218 -6 524 26 T1090 22 T1440 16 V52 H0Z" fill="white" />
        </svg>
      </section>

      <section aria-label="Our tutoring service" className="bg-white">
        <ul className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-y-5 pt-4 pb-8 lg:pt-6 lg:pb-10">
          {[
            { icon: ShieldCheck, label: "Verified tutors", detail: "ID & degree checked", color: "bg-emerald-50 text-emerald-700" },
            { icon: MapPin, label: "Local matching", detail: "Across Hyderabad", color: "bg-orange-50 text-orange-700" },
            { icon: Laptop, label: "Flexible lessons", detail: "At home or online", color: "bg-indigo-50 text-brand-indigo" },
            { icon: CalendarClock, label: "Free demo", detail: "Try the first lesson", color: "bg-purple-50 text-purple-700" },
          ].map(({ icon: Icon, label, detail, color }) => (
            <li key={label} data-reveal className="flex justify-center items-center gap-2 lg:gap-3 max-sm:flex-col max-sm:text-center md:border-l border-slate-200 first:border-0">
              <span className={`grid place-items-center size-10 lg:size-12 rounded-2xl ${color}`}>
                <Icon className="size-5 lg:size-6" />
              </span>
              <div>
                <p className="text-sm lg:text-base font-extrabold">{label}</p>
                <p className="mt-0.5 text-xs lg:text-sm text-slate-600">{detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-[#fff6ed] py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="class-greeting mb-9 lg:mb-12">
            <Greeting character="student" badge />
            <div className="greeting-copy max-w-xl text-center">
              <h2 className="text-3xl lg:text-4xl font-extrabold text-brand-ink tracking-tight text-balance">
                Learning at your child&apos;s pace
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 text-balance leading-relaxed">
                We help you find a tutor who fits your child&apos;s needs, from the first demo to exam day.
              </p>
            </div>
            <Greeting character="teacher" badge />
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-6">
            {benefits.map(({ icon: Icon, title, text, color }) => (
              <div
                key={title}
                className="group card-interactive grid grid-cols-[auto_1fr] sm:block gap-3 bg-white rounded-3xl p-5 xl:p-6 shadow-sm border border-orange-100"
              >
                <div data-stamp className={`size-11 lg:size-12 rounded-2xl grid place-items-center sm:mb-5 transition-transform duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-6 ${color}`}>
                  <Icon className="size-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-brand-ink mb-1.5">{title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="process py-14 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-brand-ink">
              How it works
            </h2>
            <Link href="/find-a-tutor"
              className="group inline-flex items-center gap-2 text-sm font-bold text-brand-indigo hover:text-brand-indigo-dark">
              Find a tutor for your child
              <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="process-flight relative">
            <svg className="hidden md:block w-full overflow-visible mb-5" viewBox="0 0 1200 76" aria-hidden="true">
              <path d={processPath} fill="none" stroke="#C7D2FE" strokeWidth="3" strokeDasharray="6 9" />
              <path className="process-line" d={processPath} fill="none" stroke="#3B43DC" strokeWidth="3" pathLength="1" />
              {[45, 351, 657, 963].map((x) => (
                <circle key={x} cx={x} cy="42" r="8" fill="white" stroke="#3B43DC" strokeWidth="4" />
              ))}
              <g className="process-plane" style={{ offsetPath: 'path("' + processPath + '")' }}>
                <PaperPlane />
              </g>
            </svg>

            <div aria-hidden="true" className="journey-track absolute md:hidden left-5 inset-y-5">
              <div className="journey-marker">
                <svg viewBox="-40 -40 80 80" className="size-11 -translate-1/2 rotate-90">
                  <PaperPlane />
                </svg>
              </div>
            </div>
            <ol className="grid md:grid-cols-4 gap-7 md:gap-5 lg:gap-6 pl-14 md:pl-0">
              {howItWorks.map((item) => (
                <li key={item.step} data-reveal>
                  <span className="text-brand-indigo font-extrabold text-xs uppercase tracking-widest">
                    Step {item.step}
                  </span>
                  <h3 className="text-lg lg:text-xl font-extrabold text-brand-ink mt-1 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="py-16 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-brand-ink text-balance">
              Ways to learn
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              From nursery to Class 12 across {ACADEMIC_BOARDS.slice(0, 5).join(", ")}.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Home,
                title: "At your home",
                desc: "Verified local tutors visit your home across Hyderabad on your preferred weekly schedule.",
              },
              {
                icon: GraduationCap,
                title: "At the tutor’s home",
                desc: "Your child studies one-on-one or in a small group at a nearby tutor’s home.",
              },
              {
                icon: Laptop,
                title: "Live online lessons",
                desc: "Work through problems together on a digital whiteboard with a subject specialist.",
              },
              {
                icon: BookOpen,
                title: "Exam preparation",
                desc: "Practise past papers and review difficult topics for board exams, JEE and NEET.",
              },
            ].map((srv) => {
              const Icon = srv.icon;
              return (
                <div
                  key={srv.title}
                  className="group card-interactive rounded-2xl bg-white p-6 border border-slate-200 hover:border-indigo-300 flex flex-col justify-between"
                >
                  <div>
                    <div data-stamp className="w-11 h-11 rounded-xl bg-indigo-50 text-[#3B43DC] flex items-center justify-center mb-4 transition-all duration-300 ease-out group-hover:scale-110 group-hover:bg-[#3B43DC] group-hover:text-white">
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
                    Explore lessons{" "}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7">
            <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-brand-ink mb-3">
              Find tutors near you
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Choose a Hyderabad locality to see the subjects and school boards covered.
            </p>
            <LocalityDirectory areas={areas} preview />
            <Link href="/areas" className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-indigo hover:underline">
              View all Hyderabad areas <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-indigo-50/70 px-5 py-6 lg:p-7">
            <h2 className="text-2xl font-extrabold tracking-tight text-brand-ink mb-4">
              Browse by subject
            </h2>
            <div className="divide-y divide-indigo-100">
              {SUBJECT_SEO_PAGES.map(({ subject, slug }) => {
                const Icon = subjectIcons[subject] ?? BookOpen;
                return (
                  <Link
                    key={slug}
                    href={`/tutors/${slug}`}
                    className="card-interactive-sm group flex items-center gap-3 py-2.5 text-brand-ink hover:text-brand-indigo rounded-lg"
                  >
                    <span className="grid place-items-center rounded-xl size-9 bg-white text-brand-indigo group-hover:bg-brand-indigo group-hover:text-white transition-colors">
                      <Icon className="size-5" />
                    </span>
                    <span className="text-sm font-bold">{subject}</span>
                    <ArrowRight className="size-4 ml-auto mr-1 text-brand-indigo transition-transform motion-safe:group-hover:translate-x-1" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 bg-[#FFF4E8]/70 border-y border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-brand-ink text-balance">
                What Hyderabad parents say
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Families share their experience of finding a tutor.
              </p>
            </div>
            <Link
              href="/testimonials"
              className="text-sm font-bold text-orange-800 hover:underline"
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
            <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-brand-ink text-balance">
              Frequently asked questions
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
      <section className="closing-banner bg-[#3B43DC] text-white">
        <HighFive />
        <div className="closing-copy px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            Ready to meet your tutor?
          </h2>
          <p className="mt-2.5 text-indigo-100 text-sm sm:text-base max-w-2xl mx-auto">
            Tell us what your child needs or talk to a local counselor.
          </p>
          <div className="mt-7 mx-auto flex flex-col sm:flex-row flex-wrap max-sm:max-w-[19rem] sm:items-center justify-center gap-3">
            <Link
              href="/find-a-tutor"
              className="hero-action group btn-smooth inline-flex items-center justify-center gap-2 rounded-xl bg-[#ffb354] hover:bg-[#ffca71] text-brand-ink px-7 py-3.5 text-sm sm:text-base font-bold shadow-lg"
            >
              Find a Tutor
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <a
              href={buildWhatsAppUrl(
                `Hi ${BRAND.name}, I'd like to discuss a tutor requirement in Hyderabad.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-smooth inline-flex items-center justify-center gap-2 rounded-xl bg-[#138342] hover:bg-[#106936] text-white px-6 py-3.5 text-sm sm:text-base font-bold shadow-md"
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
