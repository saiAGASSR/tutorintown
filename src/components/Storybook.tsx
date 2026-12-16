"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Greeting } from "./CharacterMotion";
import styles from "./Storybook.module.css";

type Phase = "closed" | "opening" | "open" | "closing";

function Cover() {
  return (
    <div className={styles.cover}>
      <svg viewBox="0 0 280 264" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M58 66q44 30 79-6t-9-25q-22 20 49 29" stroke="#dadfff" strokeWidth="2" strokeDasharray="4 6" />
        <g transform="translate(198 53) rotate(-30)">
          <path d="M-30-20 34 0-30 20l10-20Z" fill="#ff8b41" stroke="white" strokeWidth="3" />
          <path d="M-20 0 34 0-28-18Z" fill="#ffdb80" />
        </g>
        <path d="M89 180q71-13 132-2-40-3-106 10" stroke="#ff985d" strokeWidth="4" />
        <path d="M68 196v23m-12-12h23m133 9 15-16m-16 0 16 16" stroke="#ffda78" strokeWidth="6" />
        <path d="M126 215h44m-44 10h42" stroke="#bccaff" strokeWidth="5" />
        <path d="M84 35q1 14 16 15-15 2-16 17-2-15-16-17 14-1 16-15" fill="#ffda78" />
      </svg>
      <span>Maths<br /><b>Magic</b></span>
    </div>
  );
}

// A few pencil marks around the outside margins of the spread.
function Margins() {
  return (
    <svg className={styles.marks} viewBox="0 0 700 320" fill="none" strokeWidth="4"
      strokeLinecap="round" strokeLinejoin="round" preserveAspectRatio="none">
      <path d="m51 50 9 30M40 69l31-8m215 151 15 20m0-22-16 23" stroke="#7682ee" />
      <path d="m282 94 9-15 3 16 16 4-14 9 1 17-14-11-16 6 7-16-10-13Z" stroke="#ff9829" fill="#ffe388" />
      <path d="M46 233q25 19 14-13t-8 16q3 10 24 23" stroke="#ff9a54" strokeDasharray="4 9" />
      <path d="m401 74 17 6m-13-18 19 4m212 28q3 23 18 25-15 3-18 21-2-18-16-21 14-3 16-25Z"
        stroke="#49b796" />
      <path d="m398 215 14 21 30-37" stroke="#ff9053" strokeWidth="6" />
      <path d="m629 232 21-6m-17 16 20-6" stroke="#939efc" />
    </svg>
  );
}

export function Storybook() {
  const stage = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("closed");

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setPhase("open");
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Observe the stationary frame even when animations are disabled. The
    // book still needs to reset if the visitor changes settings and scrolls.
    const openAt = 0.5;
    const observer = new IntersectionObserver(entries => {
      // A fast scroll can cross several thresholds before one callback.
      const entry = entries[entries.length - 1];
      if (!entry.isIntersecting) setPhase("closed");
      else if (reduced.matches) setPhase("open");
      else if (entry.intersectionRatio >= openAt) {
        setPhase(current => current === "closed" ? "opening" : current);
      }
    }, { rootMargin: "-64px 0px 0px", threshold: [0, openAt] });
    function finishTurn() {
      if (reduced.matches) setPhase(current => current === "closed" ? current : "open");
    }
    observer.observe(stage.current!);
    reduced.addEventListener("change", finishTurn);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", finishTurn);
    };
  }, []);

  return (
    <div className={styles.stage} ref={stage} data-book={phase}>
      <div key={phase} className={styles.book} aria-hidden="true" onAnimationEnd={event => {
        if (event.target !== event.currentTarget) return;
        setPhase(phase === "closing" ? "opening" : "open");
      }}>
        <div className={styles.back} />
        <div className={styles.right} />
        <div className={styles.hinge}>
          <Cover />
        </div>
        <div className={styles.leaf} />
        <div className={styles.leaf} />
        {phase === "open" && <Margins />}
      </div>
      {phase === "open" && (
        <div className="class-greeting">
          <Greeting character="student" badge />
          <Greeting character="teacher" badge />
        </div>
      )}
      <button type="button" className={styles.ribbon}
        title="Replay book opening" aria-label="Replay book opening"
        onClick={() => setPhase("closing")} disabled={phase !== "open"}>
        <RotateCcw size={20} strokeWidth={2.6} />
      </button>
    </div>
  );
}
