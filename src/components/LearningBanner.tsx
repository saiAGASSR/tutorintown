import { Greeting } from "./CharacterMotion";
import type { ReactNode } from "react";

type Character = "student" | "teacher";

export function LearningBanner({ character, compact = false, children }: {
  character: Character;
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={compact ? "learning-banner compact-banner text-white" : "learning-banner text-white"}>
      <div className="banner-inner mx-auto px-4 sm:px-6 lg:px-8">
        <div className="banner-copy">{children}</div>
        <div className="banner-stage">
          <svg className="banner-doodles" viewBox="0 0 200 200" aria-hidden="true"
            strokeLinecap="round" fill="none" strokeWidth="3">
            <path d="M-42 178 Q-5 124 4 152T-34 141Q-51 121-26 105" stroke="#bdbaff"
              strokeDasharray="3 8" />
            <path d="M-23 84q0 12 11 13-12 0-13 11-1-11-11-12 12-1 13-12Z" fill="#ffce65" />
            <path d="M204 57l9-14m0 26 17-5m-38-13-1-13" stroke="#ffda78" strokeWidth="5" />
            <path d="M218 121l10 16m-13-3 17-10" stroke="#97f4d6" />
          </svg>
          <Greeting character={character} />
        </div>
      </div>
    </section>
  );
}
