import Link from "next/link";
import { ArrowRight, CheckCircle2, GraduationCap, ShieldCheck } from "lucide-react";

export function HeroVisual() {
  return (
    <div className="relative mx-auto max-w-md lg:max-w-lg animate-fade-up-delay-1">
      {/* Graduation Cap Floating Accent */}
      <div className="hidden sm:flex absolute -top-4 left-4 z-20 w-14 h-14 rounded-2xl bg-[#1D2B8F] border border-white/25 text-[#FF6B1A] items-center justify-center shadow-xl -rotate-12 animate-float-slow">
        <GraduationCap className="w-8 h-8" />
      </div>

      {/* Circular Focal Composition matching reference screenshot */}
      <div className="group relative aspect-square rounded-full bg-gradient-to-br from-white/95 to-indigo-50 p-5 shadow-2xl border-8 border-white/20 flex items-center justify-center overflow-hidden transition-transform duration-500 ease-out hover:scale-[1.02]">
        <svg
          viewBox="0 0 400 400"
          className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          role="img"
          aria-label="Tutor mentoring student at home with laptop and books"
        >
          <defs>
            <linearGradient id="bgDisc" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#EEF2FF" />
              <stop offset="100%" stopColor="#FFF4E8" />
            </linearGradient>
          </defs>
          <circle cx="200" cy="200" r="192" fill="url(#bgDisc)" />
          {/* Study Desk */}
          <rect x="48" y="275" width="304" height="18" rx="9" fill="#3B43DC" />
          <rect x="75" y="293" width="250" height="65" rx="6" fill="#E0E7FF" />
          {/* Laptop */}
          <path d="M135 202 H255 L265 275 H125 Z" fill="#171B36" />
          <rect x="143" y="210" width="104" height="58" rx="4" fill="#FFFFFF" />
          <rect x="153" y="220" width="52" height="8" rx="4" fill="#3B43DC" />
          <rect x="153" y="234" width="84" height="6" rx="3" fill="#CBD5E1" />
          <rect x="153" y="246" width="66" height="6" rx="3" fill="#CBD5E1" />
          <circle cx="228" cy="245" r="11" fill="#FF6B1A" />
          {/* Tutor Figure (left) */}
          <circle cx="122" cy="145" r="28" fill="#FDBA74" />
          <path
            d="M95 142 C96 116, 148 116, 149 142 C142 130, 102 130, 95 142 Z"
            fill="#1E293B"
          />
          <path d="M78 275 C78 214, 166 214, 166 275 Z" fill="#3B43DC" />
          {/* Student Figure (right) */}
          <circle cx="278" cy="154" r="25" fill="#FED7AA" />
          <path
            d="M253 150 C255 126, 301 126, 303 150 C294 139, 261 139, 253 150 Z"
            fill="#0F172A"
          />
          <path d="M236 275 C236 220, 320 220, 320 275 Z" fill="#FF6B1A" />
          {/* Floating Check Badges */}
          <circle cx="200" cy="116" r="24" fill="#FFFFFF" />
          <path
            d="M190 116 L197 123 L211 108"
            fill="none"
            stroke="#16A34A"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Books stack */}
          <rect x="292" y="254" width="46" height="10" rx="3" fill="#3B43DC" />
          <rect x="296" y="264" width="42" height="11" rx="3" fill="#FF6B1A" />
        </svg>
      </div>

      {/* Floating Card overlapping bottom-left (mirrors reference screenshot) */}
      <div className="card-interactive relative sm:absolute sm:-bottom-4 sm:-left-6 mt-4 sm:mt-0 z-20 bg-white rounded-2xl p-4 shadow-2xl border border-slate-100 max-w-[235px]">
        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-9 h-9 rounded-full bg-[#FFF4E8] text-[#FF6B1A] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-[#171B36] leading-tight">
              Book Free Demo
            </p>
            <p className="text-[11px] text-slate-500 font-medium">
              24h Verified Match SLA
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-semibold mb-3">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          ID &amp; Degree Checked Tutors
        </div>
        <Link
          href="/find-a-tutor"
          className="group/btn btn-smooth inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FF6B1A] hover:bg-[#E55A0E] text-white px-3.5 py-2 text-xs font-bold"
        >
          Post Requirement
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
