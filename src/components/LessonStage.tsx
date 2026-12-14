"use client";

import { useState, type PointerEvent, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { CharacterMotion, PortraitLayers } from "./CharacterMotion";
import { useDialogue } from "./CharacterDialogue";

export function LessonStage({ children }: { children: ReactNode }) {
  const [play, setPlay] = useState(0);
  const { say, bubble } = useDialogue("lesson");

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const stage = event.currentTarget;
    const rect = stage.getBoundingClientRect();
    stage.style.setProperty("--x", String((event.clientX - rect.left) / rect.width - 0.5));
    stage.style.setProperty("--y", String((event.clientY - rect.top) / rect.height - 0.5));
  }

  return (
    <div
      className="lesson-stage relative aspect-square"
      onPointerMove={tilt}
      onPointerLeave={({ currentTarget }) => {
        currentTarget.style.removeProperty("--x");
        currentTarget.style.removeProperty("--y");
      }}
    >
      <div key={play} className="lesson-art relative">
        <div className="lesson-disc relative aspect-square rounded-full border-[5px] lg:border-[7px] border-white/75 shadow-2xl overflow-hidden">
          <CharacterMotion className="lesson-portrait">
            <PortraitLayers portrait="lesson" onSay={say} />
          </CharacterMotion>
        </div>
        {children}
      </div>
      {bubble}
      <button
        type="button"
        aria-label="Replay lesson animation"
        title="Replay lesson animation"
        className="lesson-replay absolute bottom-[2%] right-[10%] sm:bottom-[4%] sm:right-[4%] z-20 grid place-items-center size-12 rounded-full bg-[#1D2B8F] border border-white/40 shadow-lg text-white cursor-pointer motion-reduce:hidden"
        onClick={() => {
          say();
          setPlay((n) => n + 1);
        }}
      >
        <RotateCcw size={21} />
      </button>
    </div>
  );
}
