"use client";

import { useEffect, useId, useRef } from "react";

type Eye = {
  lid: string;
  center: [number, number];
  radius: [number, number];
  travel: [number, number];
  angle: number;
};

// Each contour follows the inside of the lashes in the original SVG viewBox.
// The smaller, foreshortened eyes in the profile poses get less travel.
const eyes = {
  lessonTeacher: [
    { lid: "M324 333Q337 319 358 314Q376 308 386 325Q369 340 347 340Q332 341 324 333Z",
      center: [356, 327], radius: [12.8, 15.5], travel: [15, 5], angle: -21 },
    { lid: "M433 302Q435 285 453 275Q464 268 470 275Q474 289 462 296Q450 301 433 302Z",
      center: [453, 288], radius: [10.4, 14], travel: [8, 4], angle: -21 },
  ],
  lessonStudent: [
    { lid: "M638 372Q641 341 658 339Q677 336 679 360Q679 371 675 379Q656 373 638 372Z",
      center: [658, 358], radius: [11.2, 15.8], travel: [8, 5], angle: 23 },
    { lid: "M723 389Q726 368 741 361Q756 354 771 366Q783 376 785 400Q757 391 723 389Z",
      center: [753, 379], radius: [15.3, 19], travel: [14, 7], angle: 20 },
  ],
  student: [
    { lid: "M283 182Q284 164 296 164Q314 163 319 190Q297 188 283 182Z",
      center: [300, 177], radius: [10.3, 12.7], travel: [7, 4], angle: 13 },
    { lid: "M359 199Q362 180 377 180Q398 180 403 206Q382 208 359 199Z",
      center: [380, 194], radius: [11.6, 13.6], travel: [9, 4.5], angle: 13 },
  ],
  teacher: [
    { lid: "M256 144Q265 122 279 130Q285 133 289 137Q276 144 256 144Z",
      center: [272, 137], radius: [7.8, 8.1], travel: [6.5, 2.6], angle: -14 },
    { lid: "M319 129Q319 117 331 114Q340 112 345 124Q333 130 319 129Z",
      center: [331, 122], radius: [7.2, 7.8], travel: [4.7, 2.6], angle: -14 },
  ],
  fiveStudent: [
    { lid: "M258 309Q258 286 272 279Q292 270 304 301Q279 311 258 309Z",
      center: [282, 293], radius: [10.6, 14.5], travel: [10.5, 5], angle: -24 },
    { lid: "M331 290Q322 269 332 263Q342 256 351 286Q341 290 331 290Z",
      center: [338, 276], radius: [6.9, 12], travel: [4.2, 3.5], angle: -25 },
  ],
  fiveTeacher: [
    { lid: "M881 195Q880 176 889 175Q895 175 894 183Q889 192 881 195Z",
      center: [887, 184], radius: [4.2, 8.5], travel: [2, 2.5], angle: 12 },
    { lid: "M920 205Q921 183 932 182Q945 181 951 206Q935 213 920 205Z",
      center: [934, 196], radius: [7.1, 12.4], travel: [6.5, 4.1], angle: 12 },
  ],
} satisfies Record<string, [Eye, Eye]>;

// Convert viewport positions to the drawing's coordinates. This also handles
// the mirrored classmate, the hero's tilt, and the scroll-driven transforms.
function useGaze(pair: [Eye, Eye]) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    const group = ref.current;
    if (!group || !("IntersectionObserver" in window)) return;
    const [a, b] = pair;
    const cx = (a.center[0] + b.center[0]) / 2;
    const cy = (a.center[1] + b.center[1]) / 2;
    const angle = a.angle * Math.PI / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const distance = (b.center[0] - a.center[0]) * 1.3;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pointer: DOMPoint | null = null;
    let frame = 0;

    function update() {
      frame = 0;
      const matrix = group?.getScreenCTM();
      if (!group || !matrix || !pointer) return;
      const point = pointer.matrixTransform(matrix.inverse());
      const x = point.x - cx;
      const y = point.y - cy;
      // Both pupils aim together, slowing near the center and the lid edges.
      const length = Math.hypot(x, y, distance);
      if (!Number.isFinite(length)) return;
      group.style.setProperty("--look-x", ((cos * x + sin * y) / length).toFixed(3));
      group.style.setProperty("--look-y", ((cos * y - sin * x) / length).toFixed(3));
      group.classList.add("looking");
    }

    function schedule() {
      if (pointer && !frame) frame = requestAnimationFrame(update);
    }
    function reset() {
      pointer = null;
      cancelAnimationFrame(frame);
      frame = 0;
      group?.classList.remove("looking");
    }
    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || reduced.matches) return reset();
      pointer = new DOMPoint(event.clientX, event.clientY);
      schedule();
    }
    function leave(event: PointerEvent) {
      if (!event.relatedTarget) reset();
    }
    function stop() {
      reset();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("blur", reset);
      reduced.removeEventListener("change", reset);
    }
    const observer = new IntersectionObserver(entries => {
      // A fast scroll can cross several thresholds before one callback.
      const entry = entries[entries.length - 1];
      if (!entry.isIntersecting) return stop();
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerdown", move, { passive: true });
      window.addEventListener("pointerout", leave);
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("blur", reset);
      reduced.addEventListener("change", reset);
    });
    observer.observe(group);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [pair]);
  return ref;
}

export function Gaze({ face }: { face: keyof typeof eyes }) {
  const id = useId();
  const pair = eyes[face];
  const ref = useGaze(pair);
  return (
    <g ref={ref} className="gaze">
      <defs>
        <radialGradient id={id + "white"} cx="52%" cy="62%" r="58%">
          <stop stopColor="#fff8ee" />
          <stop offset=".65" stopColor="#f8e1d3" />
          <stop offset="1" stopColor="#c88b71" />
        </radialGradient>
        <radialGradient id={id + "brown"} cx="55%" cy="62%" r="53%">
          <stop stopColor="#2d1309" />
          <stop offset=".61" stopColor="#773619" />
          <stop offset=".86" stopColor="#3a160e" />
          <stop offset="1" stopColor="#1b0808" />
        </radialGradient>
        <linearGradient id={id + "shade"} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#340f0b" stopOpacity=".76" />
          <stop offset=".44" stopColor="#601e0e" stopOpacity="0" />
          <stop offset=".84" stopColor="#601e0e" stopOpacity="0" />
          <stop offset="1" stopColor="#752b11" stopOpacity=".18" />
        </linearGradient>
      </defs>
      {pair.map(({ lid, center: [cx, cy], radius: [rx, ry], travel: [dx, dy], angle }, i) => (
        <g key={i}>
          <clipPath id={id + i}><path d={lid} /></clipPath>
          <g clipPath={`url(#${id + i})`}>
            <path d={lid} fill={`url(#${id}white)`} />
            <g transform={`translate(${cx} ${cy}) rotate(${angle})`}>
              <g className="iris" style={{ translate: `calc(var(--look-x, 0) * ${dx}px) calc(var(--look-y, 0) * ${dy}px)` }}>
                <g transform={`scale(${rx} ${ry})`}>
                  <circle r="1" fill={`url(#${id}brown)`} />
                  <circle r=".61" fill="#110708" />
                  <circle cx=".29" cy="-.42" r=".19" fill="white" />
                  <circle cx="-.38" cy="-.23" r=".065" fill="#ffe4c5" />
                </g>
              </g>
            </g>
            <path d={lid} fill={`url(#${id}shade)`} />
          </g>
        </g>
      ))}
    </g>
  );
}
