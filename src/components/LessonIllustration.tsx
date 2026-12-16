import styles from "./LessonIllustration.module.css";

export type Mode = "home" | "studio" | "online" | "exam";

// Draw each prop independently so only the small, moving pieces need animating.
function Scene({ mode }: { mode: Mode }) {
  switch (mode) {
    case "home":
      return <>
        <path fill="#ff9863" d="M65 88V49l50-31 46 32v38Z" />
        <path fill="#ffcf83" d="M65 88V51l31-27 29 28v36Z" />
        <path fill="#fffdf4" d="M80 88V69a9 9 0 0 1 18 0v19zm56-29h14v14h-14z" />
        <path fill="#7869ed" d="M54 51 94 15h39l38 36-8 8h-38L95 30 62 59Z" />
        <path stroke="#322966" d="m94 15 39 36-8 8" />
        <path fill="#6cdac3" d="M91 45h9v9h-9zm12 23h12v12h-12z" />
        <path fill="#41bf9e" d="M43 88c-26-9 3-60 12-33 18-3 16 28 4 33Z" />
        <path d="M51 88V65m0 13 8-9m-8 4-6-5" />
        <g className={styles.float}>
          <path fill="#ff7660" d="M171 29c-23-10-8-26 0-16 11-13 24 5 0 16Z" />
        </g>
      </>;
    case "studio":
      return <>
        <path strokeWidth="5" d="M70 50 55 89m84-39 15 39" />
        <rect x="49" y="15" width="112" height="65" rx="6" fill="#ffbc69" />
        <rect x="56" y="22" width="98" height="51" rx="2" fill="#187d71" />
        <path stroke="#e5fff6" d="m70 58 14-24 15 24Zm14-24v24m25-17h9m-4-5v10m14 4h12m-12 6h12"
          className={styles.write} pathLength="1" />
        <path stroke="white" strokeWidth="4" d="M102 70h14" />
        <g className={styles.float}>
          <path fill="#7765e8" d="m128 28 1 11q16 11 35-2l-2-13" />
          <path fill="#a59aff" d="m115 23 28-14 32 8-29 16Z" />
          <path stroke="#ffc05a" d="m146 21 25 1 3 13m-2 4 2-5 3 4" />
        </g>
        <path fill="#ff8060" d="M36 65h26l-4 23H40Z" />
        <path d="m43 65-5-18m11 18 1-12m5 12 6-18" />
      </>;
    case "online":
      return <>
        <rect x="52" y="22" width="107" height="62" rx="7" fill="#7465db" />
        <rect x="59" y="29" width="93" height="47" rx="3" fill="#fff" />
        <path fill="#b7c6ff" d="M40 80h132l-7 8H46Z" />
        <path fill="#ff9550" d="M79 64V42l19 11Z" />
        <path d="M110 46h28m-28 8h18m-18 8h23" stroke="#836bdc" />
        <g className={styles.float}>
          <path fill="#7ce2c8" d="M139 11h33q6 0 6 6v14q0 6-6 6h-14l-12 9v-9h-7q-6 0-6-6V17q0-6 6-6Z" />
          <path d="M146 24h.1m9 0h.1m9 0h.1" strokeWidth="4" />
        </g>
        <path fill="#ffc55e" d="M29 61h23v16a11 11 0 0 1-23 0Z" />
        <path d="M29 66C14 62 17 80 29 77" />
      </>;
    case "exam":
      return <>
        <g transform="rotate(-9 100 50)">
          <rect x="69" y="12" width="65" height="74" rx="5" fill="#ffe0a4" />
          <rect x="75" y="17" width="53" height="63" rx="2" fill="#fff" />
          <rect x="89" y="8" width="25" height="12" rx="4" fill="#a19aff" />
          <path d="M85 49h30M85 57h22M85 65h26" stroke="#8a8ccb" />
          <path d="m93 33 7 7 13-13" stroke="#149577" strokeWidth="4" className={styles.write} pathLength="1" />
        </g>
        <path fill="#77dfc4" d="M39 68h44v10H39a5 5 0 1 1 0-10Z" />
        <path fill="#ff8b5a" d="M34 78h55v10H34a5 5 0 1 1 0-10Z" />
        <g className={styles.float}>
          <path fill="#ffce55" d="m122 79 34-52 12 8-35 52-15 6Z" />
          <path fill="#ff8267" d="m156 27 5-8q6-4 12 8l-5 8Z" />
          <path fill="#fff8db" d="m122 79 11 8-15 6Z" />
        </g>
      </>;
  }
}

export function LessonIllustration({ mode }: { mode: Mode }) {
  return (
    <svg viewBox="0 0 210 104" className={styles.art} fill="none" stroke="#322960"
      strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <ellipse cx="105" cy="89" rx="82" ry="6" stroke="none" fill="#332b8317" />
      <path stroke="currentColor" opacity=".42" strokeDasharray="2 7" d="M14 55Q26 8 93 15T194 69" />
      <Scene mode={mode} />
      <path className={styles.spark} fill="#ffcf46" strokeWidth="1.8"
        d="M32 15q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11Zm151 41q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Z" />
    </svg>
  );
}
