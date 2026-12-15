"use client";

import { useId, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Gaze } from "./Gaze";
import { HighFiveFace } from "./HighFiveFace";
import { CharacterMotion } from "./CharacterMotion";
import { useDialogue } from "./CharacterDialogue";

// Trace the shared edge once so the palms meet at exactly the same coordinates.
const contact = "M573 0L571 69L569 120L564 131L566 154L563 205L561 216";
const partners = [
  {
    body: "M0 0H395L387 286L397 364Q453 330 480 422L546 440V800H0Z",
    arm: contact + "L548 433L470 432Q395 428 390 380L400 303L485 0Z",
    elbow: "436px 393px",
  },
  {
    body: "M780 0H1200V800H745L737 481Q629 420 716 314L746 309Z",
    arm: contact + "L596 360L698 458Q767 445 757 346L720 299L674 0Z",
    elbow: "704px 399px",
  },
];

export function HighFive() {
  const id = useId();
  const [take, setTake] = useState(0);
  const { say, bubble } = useDialogue("highFive");
  return (
    <CharacterMotion className="high-five">
      <svg viewBox="0 0 1200 800" role="img" aria-label="A student and her teacher high-five">
        <defs>
          <image id={id} width="1200" height="800" href="/illustrations/high-five.webp" />
        </defs>
        {partners.map(({ body, arm, elbow }, i) => (
          <g key={i} className={i ? "five-teacher" : "five-student"} data-face={i ? "teacher" : "student"}>
            <clipPath id={id + "body" + i}><path d={body} /></clipPath>
            <clipPath id={id + "arm" + i}><path d={arm} /></clipPath>
            <use href={"#" + id} clipPath={`url(#${id}body${i})`} />
            <Gaze face={i ? "fiveTeacher" : "fiveStudent"} />
            <HighFiveFace teacher={i === 1} />
            <g key={take} className="five-arm" style={{ transformOrigin: elbow }}>
              <use href={"#" + id} clipPath={`url(#${id}arm${i})`} />
            </g>
          </g>
        ))}
        <g key={take} transform="translate(570 112)">
          {[-112, -79, -46, -12, 22, 55, 88, 121].map((angle, i) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path className="clap-ray" d="M0 -96V-146" strokeLinecap="round" strokeWidth="15"
                stroke={i % 2 ? "#fff" : "#ffcc57"} />
            </g>
          ))}
        </g>
      </svg>
      <button
        type="button"
        className="high-five-button absolute inset-0 cursor-pointer rounded-3xl"
        onClick={event => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width;
          // The center replay symbol and keyboard activation alternate speakers.
          say(!event.detail || Math.abs(x - .5) < .12 ? undefined : x < .5 ? "student" : "teacher");
          setTake((n) => n + 1);
        }}
        aria-label="High five and say the next line"
      >
        <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-white/50 bg-indigo-900/70 p-3 text-white motion-reduce:hidden">
          <RotateCcw size={18} />
        </span>
      </button>
      {bubble}
    </CharacterMotion>
  );
}
