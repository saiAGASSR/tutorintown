"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { CharacterMotion, PortraitLayers } from "./CharacterMotion";
import { useDialogue } from "./CharacterDialogue";

export function LessonStage({ children }: { children: ReactNode }) {
  const [play, setPlay] = useState(0);
  const { say, bubble } = useDialogue("lesson");

  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let x = 0;
    let y = 0;
    function tilt(event: PointerEvent) {
      if (event.pointerType !== "mouse" || reduced.matches) return;
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = stage.getBoundingClientRect();
        if (!rect.width) return;
        stage.style.setProperty("--x", ((x - rect.left) / rect.width - .5).toFixed(3));
        stage.style.setProperty("--y", ((y - rect.top) / rect.height - .5).toFixed(3));
      });
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      stage.style.removeProperty("--x");
      stage.style.removeProperty("--y");
    }
    stage.addEventListener("pointermove", tilt, { passive: true });
    stage.addEventListener("pointerleave", reset);
    reduced.addEventListener("change", reset);
    return () => {
      reset();
      stage.removeEventListener("pointermove", tilt);
      stage.removeEventListener("pointerleave", reset);
      reduced.removeEventListener("change", reset);
    };
  }, []);

  return (
    <div ref={stageRef} className="lesson-stage relative aspect-square">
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
