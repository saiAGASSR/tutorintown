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
        <Greeting character={character} />
      </div>
    </section>
  );
}
