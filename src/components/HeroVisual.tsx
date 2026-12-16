import { LessonStage } from "./LessonStage";
import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";

const flight = "M-55 328 C100 455 495 448 485 215 C481 116 402 156 437 209 C483 266 524 106 460 30";

export function PaperPlane() {
  return (
    <g className="plane-wings">
      <path d="M36 0L-30 24L-18 1L-30 -22Z" fill="#FF853E" stroke="white" strokeWidth="3" strokeLinejoin="round" />
      <path d="M32 0L-18 1L-28 -19Z" fill="#FFD39E" />
      <path d="M32 0L-18 1L-15 14Z" fill="#C4460C" />
    </g>
  );
}

function FlightEffects() {
  return (
    <svg viewBox="0 0 480 480" aria-hidden="true"
      className="flight pointer-events-none absolute inset-0 size-full overflow-visible">
      <defs>
        <mask id="flight-trace" maskUnits="userSpaceOnUse" x="-80" y="-30" width="640" height="540">
          <path className="flight-trace" d={flight} pathLength="1" fill="none" stroke="white" strokeWidth="10" />
        </mask>
      </defs>
      <path d={flight} fill="none" stroke="#94B1FF" strokeWidth="3" strokeLinecap="round"
        strokeDasharray="5 9" mask="url(#flight-trace)" />
      <g className="paper-plane" style={{ offsetPath: 'path("' + flight + '")' }}>
        <PaperPlane />
      </g>
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i} transform={"translate(351 85) rotate(" + i * 15 + ")"}>
          <rect className="lesson-confetti" x="-3" y="-36" width="6" height={i % 2 ? 13 : 7}
            rx="3" fill={["#FF6B1A", "#25C997", "#FFBA32", "#6872FF"][i % 4]} />
        </g>
      ))}
    </svg>
  );
}

export function HeroVisual() {
  return (
    <div className="lesson relative mx-auto w-[83%] max-w-[25rem] md:w-[95%] lg:max-w-[30rem]">
      <svg className="lesson-sketches absolute inset-0 w-full overflow-visible pointer-events-none"
        viewBox="0 0 480 480" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <g transform="rotate(-32 240 240)">
          <ellipse cx="240" cy="240" rx="274" ry="224"
            stroke="white" strokeOpacity=".38" strokeDasharray="4 9" strokeWidth="2" />
          <g className="lesson-orbit">
            <circle cx="514" cy="240" r="6" fill="#88f3d4" />
            <circle cx="509" cy="198" r="3" fill="white" />
            <circle cx="-34" cy="240" r="5" fill="#ffb25b" />
            <circle cx="-31" cy="273" r="2.5" fill="white" />
          </g>
        </g>
        <g strokeWidth="3.5">
          <path className="lesson-star" d="M8 100Q8 119 25 122Q7 123 5 143Q5 124 -12 121Q5 119 8 100Z"
            stroke="#ffda78" fill="#ffda78" />
          <path className="lesson-star" d="M478 338Q481 351 493 352Q480 356 481 370Q477 356 465 355Q478 352 478 338Z"
            stroke="#ffefc6" />
          <path className="lesson-star" d="M197 -23L195 -6M187 -16L205 -13" stroke="#afbaff" />
          <path className="lesson-star" d="M-29 254L-20 272M-33 267L-15 259" stroke="#c8ceff" />
        </g>
      </svg>

      <a href="#maths-magic" className="lesson-book absolute top-[1%] left-[7%] z-20 size-12 lg:size-16 grid place-items-center rounded-2xl bg-[#25299f] border border-white/25 shadow-xl -rotate-12"
        title="Open the pop-up book" aria-label="Open the pop-up book">
        <svg viewBox="0 0 48 48" className="w-4/5" aria-hidden="true">
          <path d="M3 12Q15 8 24 14Q33 8 45 12V39Q33 36 24 41Q15 36 3 39Z" fill="#ff8338" />
          <path d="M5 9Q15 6 24 11Q33 6 43 9V35Q33 32 24 37Q15 32 5 35Z" fill="#fff8de" />
          <path d="M24 11V37" stroke="#f5c184" strokeWidth="2" />
          <path d="M32 15L34 19L39 20L35 23L36 28L32 25L28 28L29 23L26 20L30 19Z" fill="#ff9237" />
          <path className="lesson-page" d="M24 11Q15 4 8 5V31Q16 31 24 37Z" fill="#ffda78" />
        </svg>
      </a>

      <LessonStage>
        <svg className="lesson-chart" viewBox="0 0 166 110" aria-hidden="true">
          <g strokeLinecap="round" strokeLinejoin="round" transform="translate(-122 -38)">
            <rect x="126" y="42" width="148" height="98" rx="16" fill="white" />
            <path d="M148 64V119H252" fill="none" stroke="#CBD5E1" strokeWidth="4" />
            <path className="lesson-line" pathLength="1" d="M158 106L182 85L203 97L235 65"
              stroke="#3B43DC" strokeWidth="6" fill="none" />
            <circle className="lesson-point" cx="235" cy="65" r="7" fill="#FF6B1A" />
            <g className="lesson-check">
              <circle cx="265" cy="120" r="23" fill="#16A34A" stroke="white" strokeWidth="5" />
              <path pathLength="1" d="M255 120L262 127L275 113" fill="none" stroke="white" strokeWidth="5" />
            </g>
          </g>
        </svg>
        <FlightEffects />
      </LessonStage>

      <Link
        href="/find-a-tutor"
        className="lesson-demo group btn-smooth absolute -bottom-1 -left-3 sm:-left-4 lg:-left-10 z-20 flex items-center gap-2.5 rounded-2xl bg-white px-3 py-2.5 lg:px-4 lg:py-3.5 text-brand-ink shadow-[0_12px_30px_#15195936]"
      >
        <span className="size-8 sm:size-9 lg:size-11 rounded-full bg-emerald-50 text-emerald-700 grid place-items-center">
          <CalendarCheck className="size-5 lg:size-6" />
        </span>
        <span className="text-left">
          <span className="block max-[380px]:text-xs text-sm lg:text-base font-extrabold">Book a free demo</span>
          <span className="block max-[380px]:hidden mt-0.5 text-xs text-slate-600">Meet your tutor</span>
        </span>
        <ArrowRight className="max-[425px]:hidden size-4 ml-1 text-brand-indigo transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  );
}
