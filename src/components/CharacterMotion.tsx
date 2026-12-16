"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Heart, Star } from "lucide-react";
import { Gaze } from "./Gaze";
import { IdeaSpark } from "./IdeaSpark";
import { useDialogue } from "./CharacterDialogue";
import type { Speaker } from "./dialogueLines";

type Portrait = "lesson" | "student" | "teacher";

// All joints and expression masks are in the original portrait's pixel space.
type Oval = [cx: number, cy: number, rx: number, ry: number];
type Face = { eyes: Oval[]; smile: Oval };
type Frame = [x: number, y: number, width: number, height: number];
const expressions: Record<Portrait, { frame: Frame; faces: Face[] }> = {
  lesson: {
    frame: [270, 210, 570, 320],
    faces: [
      { eyes: [[354, 330, 51, 35], [460, 288, 44, 37]], smile: [421, 395, 65, 42] },
      { eyes: [[657, 357, 40, 40], [754, 383, 56, 48]], smile: [683, 450, 67, 46] },
    ],
  },
  student: {
    frame: [248, 132, 204, 170],
    faces: [{ eyes: [[296, 178, 35, 31], [382, 195, 41, 33]], smile: [326, 251, 50, 35] }],
  },
  teacher: {
    frame: [224, 74, 168, 158],
    faces: [{ eyes: [[273, 140, 28, 20], [335, 122, 26, 20]], smile: [316, 187, 52, 32] }],
  },
};

// A rounded overlap at the wrist keeps the joint covered through the wave.
const hands = {
  student: {
    palm: "M0 0H202L192 108L140 162Q102 192 51 160H0Z",
    body: "M0 160H51Q96 137 140 160L192 108L202 0H640V640H0Z",
    wrist: "98px 161px",
  },
  teacher: {
    palm: "M0 140H154L195 209V282L148 328Q112 370 63 330H0Z",
    body: "M0 0H640V640H0V330H63Q110 302 148 328L195 282V209L154 140H0Z",
    wrist: "108px 330px",
  },
};

// Start a complete gesture on entry. Scrolling slowly must never freeze a blink.
export function CharacterMotion({ children, className }: {
  children: ReactNode;
  className: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = ref.current;
    if (!scene || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      // A fast scroll can cross several thresholds before one callback.
      const entry = entries[entries.length - 1];
      if (entry.intersectionRatio >= 0.55) scene.classList.add("performing");
      if (!entry.isIntersecting) scene.classList.remove("performing");
    }, { rootMargin: "-80px 0px 0px", threshold: [0, 0.55] });
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      // A visible part of the illustration can be tapped before the scroll trigger.
      onClickCapture={event => event.currentTarget.classList.add("performing")}
    >
      {children}
    </div>
  );
}

export function Greeting({ character, badge = false }: {
  character: "student" | "teacher";
  badge?: boolean;
}) {
  const [take, setTake] = useState(0);
  const { bubble, say } = useDialogue(badge ? "classmates" : character, badge ? character : undefined);
  return (
    <CharacterMotion className={`${badge ? "classmate" : "character"} character-${character}`}>
      <div className="character-layer">
        <PortraitLayers key={take} portrait={character} onSay={say} />
        {!badge && <IdeaSpark teacher={character === "teacher"} onBurst={() => {
          say();
          setTake((n) => n + 1);
        }} />}
      </div>
      {bubble}
    </CharacterMotion>
  );
}

function CharacterButton({ teacher, label, onReact }: {
  teacher: boolean;
  label: string;
  onReact: () => void;
}) {
  const [burst, setBurst] = useState(0);
  const Icon = teacher ? Heart : Star;
  useEffect(() => {
    if (!burst) return;
    const timeout = window.setTimeout(() => setBurst(0), 1250);
    return () => window.clearTimeout(timeout);
  }, [burst]);

  return (
    <button
      type="button"
      className={`character-button ${teacher ? "greet-teacher" : "greet-student"}`}
      aria-label={label}
      onClick={() => {
        setBurst(count => count + 1);
        onReact();
      }}
    >
      <span key={burst} className={burst ? "friend-icon cheering" : "friend-icon"} aria-hidden="true">
        <Icon fill="currentColor" stroke="white" strokeWidth={1.8} />
        {!!burst && (
          <svg viewBox="-50 -50 100 100" className="cheer-rays" fill="currentColor">
            {Array.from({ length: 8 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 45})`}>
                <path d="M0 -38Q0 -31 6 -31Q0 -31 0 -24Q0 -31 -6 -31Q0 -31 0 -38Z"
                  stroke="white" strokeWidth="1.5" />
              </g>
            ))}
          </svg>
        )}
      </span>
    </button>
  );
}

export function PortraitLayers({ portrait, onSay }: { portrait: Portrait; onSay: (speaker: Speaker) => void }) {
  const id = useId();
  const size = portrait === "lesson" ? 1024 : 640;
  const hand = portrait === "lesson" ? null : hands[portrait];
  const { frame: [x, y, width, height], faces } = expressions[portrait];
  const source = portrait === "teacher" ? "teacher-wave" : portrait;

  const artwork = useRef<SVGSVGElement>(null);
  const [wave, setWave] = useState(0);

  function greet(index: number, teacher: boolean) {
    onSay(teacher ? "teacher" : "student");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const face = artwork.current?.querySelector(index ? ".pupil-face" : ".lead-face");
    if (!face) return;
    if (hand) setWave(count => count + 1);

    // Briefly override the idle blink. Its clock continues behind the gesture.
    face.querySelectorAll(".eyelids").forEach((lid, i) => {
      // Change cels over two frames, then hold the closed pose. A slower
      // crossfade would show both the pupil and the lashes at once.
      const frames = teacher
        ? { opacity: i === 0 ? [0, 1, 1, 0] : [0, 0, 0, 0], offset: [0, .08, .82, 1] }
        : { opacity: [0, 1, 1, 0, 0, 1, 1, 0], offset: [0, .07, .36, .42, .63, .7, .91, 1] };
      lid.animate(frames, { duration: teacher ? 395 : 485 });
    });
  }

  function overlay(name: string, areas: Oval[]) {
    return (
      <>
        <mask id={id + name}>
          {areas.map(([cx, cy, rx, ry]) => (
            <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id}feather)`} />
          ))}
        </mask>
        <use href={`#${id}expression`} mask={`url(#${id + name})`} />
      </>
    );
  }

  return (
    <>
      {portrait === "lesson" && (
        <Image src="/illustrations/lesson.webp" width={size} height={size} preload
          alt="A tutor and a young student celebrating an answer together" />
      )}
      <svg ref={artwork} className="portrait-cels" viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <radialGradient id={id + "feather"}>
            <stop offset="76%" stopColor="white" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <image id={id + "expression"} href={`/illustrations/${portrait}-expression.webp`}
            x={x} y={y} width={width} height={height} />
        </defs>
        {hand && (
          <>
            <defs>
              <image id={id + "pose"} href={`/illustrations/${source}.webp`} width={size} height={size} />
              <clipPath id={id + "body"}><path d={hand.body} /></clipPath>
              <clipPath id={id + "palm"}><path d={hand.palm} /></clipPath>
            </defs>
            <use href={`#${id}pose`} clipPath={`url(#${id}body)`} />
            <g key={wave} className="waving-hand" style={{ transformOrigin: hand.wrist, animationDelay: wave ? "0s" : undefined }}>
              <use href={`#${id}pose`} clipPath={`url(#${id}palm)`} />
            </g>
          </>
        )}
        {faces.map(({ eyes, smile }, i) => (
          <g key={i} className={i ? "pupil-face" : "lead-face"}
            data-face={portrait === "lesson" ? (i ? "student" : "teacher") : portrait}>
            <Gaze face={portrait === "lesson" ? (i ? "lessonStudent" : "lessonTeacher") : portrait} />
            {eyes.map((eye, j) => (
              <g key={j} className="eyelids">{overlay("blink" + i + j, [eye])}</g>
            ))}
            <g className="quiet-smile">{overlay("smile" + i, [smile])}</g>
          </g>
        ))}
      </svg>
      {faces.map((_, index) => {
        const teacher = portrait === "teacher" || (portrait === "lesson" && index === 0);
        const label = portrait === "lesson"
          ? (teacher ? "Make the tutor wink" : "Cheer with the student")
          : (teacher ? "Wave to the teacher" : "Wave to the student");
        return (
          <CharacterButton key={label} teacher={teacher} label={label} onReact={() => greet(index, teacher)} />
        );
      })}
    </>
  );
}
