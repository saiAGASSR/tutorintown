"use client";

import { useState } from "react";
import { Lightbulb, Star } from "lucide-react";

export function IdeaSpark({ teacher, onBurst }: { teacher: boolean; onBurst: () => void }) {
  const [burst, setBurst] = useState(0);
  const Icon = teacher ? Lightbulb : Star;
  const label = teacher ? "Light up the idea bulb" : "Make the star sparkle";

  return (
    <div className="idea">
      <div key={burst} aria-hidden="true">
        <Icon className="idea-icon" strokeWidth={2.4} />
        <svg className="idea-rays" viewBox="0 0 100 100" fill="none" strokeLinecap="round">
          <path d="M12 47L3 44M19 30L8 21M33 20L29 5" stroke="#FFCC73" strokeWidth="5" />
          <path d="M76 24L84 13M86 40L97 36" stroke="white" strokeWidth="5" />
          {burst > 0 && Array.from({ length: 12 }, (_, i) => (
            <g key={i} transform={`translate(50 50) rotate(${i * 30})`}>
              <path className="idea-spark" fill={i % 2 ? "white" : "#ffce56"}
                d="M0 -43L3 -36L10 -33L3 -30L0 -23L-3 -30L-10 -33L-3 -36Z" />
            </g>
          ))}
        </svg>
      </div>
      <button
        type="button"
        className="absolute inset-0 cursor-pointer rounded-full pointer-events-auto motion-reduce:hidden focus-visible:outline-2 focus-visible:outline-white"
        aria-label={label}
        title={label}
        onClick={() => {
          setBurst((count) => count + 1);
          onBurst();
        }}
      />
    </div>
  );
}
