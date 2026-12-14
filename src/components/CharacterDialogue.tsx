"use client";

import { useEffect, useRef, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { useReadAloud } from "./useReadAloud";

export type Speaker = "teacher" | "student";
type Line = readonly [Speaker, string];

const scripts = {
  lesson: [
    ["teacher", "Ready to play?"],
    ["student", "You bet!"],
    ["teacher", "What’s 3 + 4?"],
    ["student", "Seven!"],
    ["teacher", "You got it!"],
    ["student", "One more?"],
  ],
  classStudent: [
    ["student", "My turn!"],
    ["student", "Watch me!"],
    ["student", "I did it!"],
    ["student", "Again?"],
  ],
  classTeacher: [
    ["teacher", "Go for it!"],
    ["teacher", "You’ve got this!"],
    ["teacher", "Nice work!"],
    ["teacher", "Of course!"],
  ],
  highFive: [
    ["student", "High five!"],
    ["teacher", "Up high!"],
    ["student", "We did it!"],
    ["teacher", "What a team!"],
  ],
  teacher: [
    ["teacher", "Welcome!"],
    ["teacher", "Let’s begin!"],
    ["teacher", "Nice start!"],
    ["teacher", "Ask away!"],
  ],
  student: [
    ["student", "Hi there!"],
    ["student", "Pick me!"],
    ["student", "I’m ready!"],
    ["student", "Let’s go!"],
  ],
} as const satisfies Record<string, readonly Line[]>;

// Scroll through the whole conversation, or ask a particular person to speak.
function nextLine(lines: readonly Line[], current: number, speaker?: Speaker) {
  for (let step = 1; step <= lines.length; step++) {
    const next = (current + step) % lines.length;
    if (!speaker || lines[next][0] === speaker) return next;
  }
  return current;
}

export function useDialogue(scene: keyof typeof scripts) {
  const lines = scripts[scene];
  const anchor = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [turn, setTurn] = useState({ index: 0, manual: false });
  const spoken = useRef<typeof turn | null>(null);
  const [speaker, text] = lines[turn.index];
  const holdUntil = useRef(0);
  const { available, playing, read } = useReadAloud(speaker, text, visible);

  function say(who?: Speaker) {
    holdUntil.current = performance.now() + 1300;
    setTurn(last => ({ index: nextLine(lines, last.index, who), manual: true }));
  }

  useEffect(() => {
    const speech = anchor.current;
    if (!speech) return;
    let start = window.scrollY;
    let entered = false;
    let watching = false;

    function advance() {
      setTurn(last => ({ index: nextLine(lines, last.index), manual: false }));
    }
    function scroll() {
      const distance = Math.max(80, Math.min(135, window.innerHeight * .13));
      if (Math.abs(window.scrollY - start) < distance) return;
      start = window.scrollY;
      if (performance.now() < holdUntil.current) return;
      holdUntil.current = performance.now() + 850;
      advance();
    }
    function enter() {
      if (watching) return;
      watching = true;
      start = window.scrollY;
      if (entered && performance.now() >= holdUntil.current) advance();
      entered = true;
      setVisible(true);
      window.addEventListener("scroll", scroll, { passive: true });
    }
    function leave() {
      watching = false;
      window.removeEventListener("scroll", scroll);
    }

    if (!("IntersectionObserver" in window)) {
      enter();
      return leave;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) enter();
      if (!entry.isIntersecting) {
        leave();
        setVisible(false);
      }
    }, { rootMargin: "-64px 0px 0px" });
    observer.observe(speech);
    return () => {
      leave();
      observer.disconnect();
    };
  }, [lines]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!visible || scene === "highFive" || reduced.matches) return;
    // Ending audio should leave a smile, without playing the silent gesture again.
    if (playing) spoken.current = turn;
    else if (spoken.current === turn) return;
    const face = scene === "lesson" && speaker === "student" ? ".pupil-face" : ".lead-face";
    const mouth = anchor.current?.parentElement?.querySelector(face + " .quiet-smile");
    // Switch cleanly between the open and closed drawings on each syllable.
    const motion = mouth?.animate(
      [1, 0, 0, 1, 0, 0, 1, 0, 0].map(opacity => ({ opacity, easing: "steps(1, end)" })),
      { duration: speaker === "student" ? 820 : 980, delay: playing ? 0 : 140, iterations: playing ? Infinity : 1 }
    );
    const cancel = () => motion?.cancel();
    reduced.addEventListener("change", cancel);
    return () => {
      reduced.removeEventListener("change", cancel);
      cancel();
    };
  }, [visible, scene, speaker, turn, playing]);

  const who = speaker === "teacher" ? "Tutor" : "Student";
  const bubble = (
    <span ref={anchor} className={`speech speech-${speaker}`} data-visible={visible}>
      <button
        type="button"
        className="speech-button"
        disabled={!available}
        aria-label={`${playing ? "Stop" : available ? "Listen to" : ""} ${who} — ${text}`}
        onClick={() => {
          holdUntil.current = performance.now() + 2200;
          read();
        }}
      >
        <span key={turn.index} className="speech-paper">
          <span>{text}</span>
          {available && (
            <span className="speech-audio" aria-hidden="true">
              {playing ? <Square size={12} fill="currentColor" /> : <Volume2 size={16} />}
            </span>
          )}
        </span>
      </button>
      <span className="sr-only" role="status">{visible && turn.manual ? `${who} says “${text}”` : ""}</span>
    </span>
  );
  return { say, bubble };
}
